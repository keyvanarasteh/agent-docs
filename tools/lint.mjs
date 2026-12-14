#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseFrontmatter, parseYamlSubset } from './build.mjs';

const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /\bsk-[A-Za-z0-9]{20,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /password\s*=\s*['"][^'"]+['"]/i,
];

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

export function lintAll(rootDir, { isPrivate = false } = {}) {
  const errors = [];
  const indexPath = join(rootDir, 'dist', 'index.json');
  if (!existsSync(indexPath)) {
    errors.push('dist/index.json is missing; run node tools/build.mjs first');
    return errors;
  }

  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  const paths = new Set();
  const aliases = new Map();

  function visit(nodes) {
    for (const n of nodes) {
      if (paths.has(n.path)) errors.push(`Duplicate path: ${n.path}`);
      paths.add(n.path);

      if (n.kind === 'section') {
        if (!n.heading) errors.push(`Missing heading on section ${n.path}`);
      } else {
        if (!n.title) errors.push(`Missing title on ${n.path}`);
        const maxDesc = n.kind === 'skill' ? 1024 : 250;
        if (!n.description) errors.push(`Missing description on ${n.path}`);
        else if (n.description.length > maxDesc) errors.push(`Description > ${maxDesc} chars on ${n.path} (${n.description.length})`);
      }
      if (n.kind === 'doc' && !n.use_cases) {
        errors.push(`Missing use_cases on doc ${n.path}`);
      }
      for (const alias of n.aliases || []) {
        if (aliases.has(alias)) errors.push(`Duplicate alias "${alias}" (${aliases.get(alias)} and ${n.path})`);
        aliases.set(alias, n.path);
      }
      if (Array.isArray(n.children)) visit(n.children);
    }
  }

  visit(index.tree || []);

  for (const [alias, target] of aliases) {
    if (paths.has(alias)) errors.push(`Alias "${alias}" (for ${target}) collides with a real path`);
  }

  const docsFiles = walkFiles(join(rootDir, 'docs')).filter((f) => {
    const rel = relative(rootDir, f);
    return f.endsWith('.md') && !rel.startsWith('docs/agents/');
  });

  for (const file of docsFiles) {
    const rel = relative(rootDir, file);
    const raw = readFileSync(file, 'utf8');
    const { data, body } = parseFrontmatter(raw);

    if (!isPrivate) {
      if (data.visibility === 'private') errors.push(`Public repo cannot contain visibility: private (${rel})`);
      if (data.permission) errors.push(`Public repo cannot contain permission field (${rel})`);
    }

    if (rel.startsWith('docs/packages/') && !rel.endsWith('_index.md')) {
      if (!/^STOP\./m.test(body)) errors.push(`Package doc missing STOP. line: ${rel}`);
      if (!/^##\s+Rules that bite\b/m.test(body)) errors.push(`Package doc missing "## Rules that bite": ${rel}`);
    }

    // Check relative markdown links [label](target)
    const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
    let m;
    while ((m = linkRe.exec(body)) !== null) {
      const target = m[1].split('#')[0].trim();
      if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
      const resolved = resolve(dirname(file), target);
      if (!existsSync(resolved)) {
        errors.push(`Broken relative link "${m[1]}" in ${rel}`);
      }
    }
  }

  // Validate skills/
  const skillsDir = join(rootDir, 'skills');
  if (existsSync(skillsDir)) {
    for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      const folderName = entry.name;
      const skillDir = join(skillsDir, folderName);
      const skillMd = join(skillDir, 'SKILL.md');
      if (!existsSync(skillMd)) {
        errors.push(`Skill missing SKILL.md: skills/${folderName}`);
        continue;
      }
      const rawSkill = readFileSync(skillMd, 'utf8');
      const { data: sData, body: sBody } = parseFrontmatter(rawSkill);
      if (sData.name !== folderName) errors.push(`Skill name "${sData.name}" must match folder "${folderName}"`);
      if (!/^[a-z0-9-]+$/.test(String(sData.name || '')) || String(sData.name || '').length > 64) {
        errors.push(`Invalid skill name "${sData.name}"`);
      }
      const sDesc = String(sData.description || '');
      if (!sDesc) errors.push(`Skill missing description: ${folderName}`);
      else if (sDesc.length > 1024) errors.push(`Skill description > 1024 chars: ${folderName}`);
      if (!/##\s+Do not trust your memory/i.test(sBody)) errors.push(`Skill missing "Do not trust your memory": ${folderName}`);
      if (!/##\s+Routing table/i.test(sBody) || !/Always load/i.test(sBody)) errors.push(`Skill missing routing table: ${folderName}`);
      if (!isPrivate && sData.metadata?.visibility === 'private') {
        errors.push(`Public repo cannot contain private skill: ${folderName}`);
      }

      const refsDir = join(skillDir, 'references');
      if (existsSync(refsDir)) {
        for (const rf of readdirSync(refsDir)) {
          if (!rf.endsWith('.md') || rf === 'lookup.md') continue;
          const refRaw = readFileSync(join(refsDir, rf), 'utf8');
          if (!/^>\s*Source:/m.test(refRaw) || !/^>\s*Last changed:/m.test(refRaw)) {
            errors.push(`Reference missing provenance header: skills/${folderName}/references/${rf}`);
          }
        }
      }

      for (const sf of walkFiles(skillDir)) {
        const bytes = Buffer.byteLength(readFileSync(sf, 'utf8'), 'utf8');
        if (bytes > 262144) errors.push(`Skill file exceeds 256 KB: ${relative(rootDir, sf)}`);
      }
    }

    const skillsIdxPath = join(rootDir, 'dist', 'agent-skills-index.json');
    if (!existsSync(skillsIdxPath)) {
      errors.push('dist/agent-skills-index.json missing; run node tools/build.mjs');
    } else {
      const idx = JSON.parse(readFileSync(skillsIdxPath, 'utf8'));
      if (idx.$schema !== 'https://schemas.agentskills.io/discovery/0.2.0/schema.json') {
        errors.push('dist/agent-skills-index.json must declare v0.2.0 $schema');
      }
      if (!Array.isArray(idx.skills)) {
        errors.push('dist/agent-skills-index.json skills must be an array');
      } else {
        for (const s of idx.skills) {
          if (!s.name || !['skill-md', 'archive'].includes(s.type) || !s.description || !s.url || !/^sha256:[a-f0-9]{64}$/.test(String(s.digest || ''))) {
            errors.push(`Invalid skill discovery entry in agent-skills-index.json: ${s.name || '(unnamed)'}`);
          } else if (s.type === 'archive') {
            const archivePath = join(rootDir, 'dist', 'skills', `${s.name}.tar.gz`);
            if (!existsSync(archivePath)) {
              errors.push(`Missing archive for skill "${s.name}": dist/skills/${s.name}.tar.gz`);
            }
          }
        }
      }
    }
  }

  // Allowlist check for links.yaml
  const linksPath = join(rootDir, 'links.yaml');
  if (!isPrivate && existsSync(linksPath)) {
    const parsed = parseYamlSubset(readFileSync(linksPath, 'utf8'));
    const allowlist = new Set((process.env.AGENT_DOCS_PUBLIC_REPOS || 'keyvanarasteh/agent-docs').split(',').map((s) => s.trim()).filter(Boolean));
    for (const link of parsed.links || []) {
      if (!allowlist.has(link.repo)) {
        errors.push(`Link repo "${link.repo}" is not in AGENT_DOCS_PUBLIC_REPOS allowlist`);
      }
    }
  }

  // Secret scan across repo text files
  for (const file of walkFiles(rootDir)) {
    if (file.endsWith('.png') || file.endsWith('.jpg')) continue;
    const rel = relative(rootDir, file);
    if (rel === 'tools/lint.mjs') continue;
    const content = readFileSync(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.test(content)) {
        errors.push(`Potential secret matched ${pat} in ${rel}`);
      }
    }
  }

  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rootDir = resolve(import.meta.dirname, '..');
  const isPrivate = process.argv.includes('--private');
  const errors = lintAll(rootDir, { isPrivate });
  if (errors.length > 0) {
    console.error('Lint failed:\n' + errors.map((e) => `- ${e}`).join('\n'));
    process.exit(1);
  }
  console.log('lint OK');
}
