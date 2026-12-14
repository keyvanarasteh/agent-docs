#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, posix, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

export const BASE_URL = 'https://id.qrofessor.com/docs/agents';
export const SKILLS_BASE_URL = 'https://id.qrofessor.com/skills';
export const DEFAULT_REPO = 'keyvanarasteh/agent-docs';
export const SKILLS_DISCOVERY_SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';

function stripQuotes(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseScalar(val) {
  const s = val.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === '[]') return [];
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => stripQuotes(item));
  }
  return stripQuotes(s);
}

/**
 * Minimal zero-dependency YAML subset parser for frontmatter and links.yaml.
 * Supports top-level scalars, inline arrays, block arrays of scalars or objects, and nested maps.
 */
export function parseYamlSubset(text) {
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');
  const lines = rawLines.filter((l) => l.trim() !== '' && !l.trim().startsWith('#'));
  const root = {};
  let i = 0;

  function indentOf(line) {
    let n = 0;
    while (n < line.length && line[n] === ' ') n++;
    return n;
  }

  function parseBlock(minIndent) {
    if (i >= lines.length) return {};
    const firstIndent = indentOf(lines[i]);
    if (firstIndent < minIndent) return {};

    if (lines[i].trim().startsWith('- ')) {
      const arr = [];
      while (i < lines.length) {
        const ind = indentOf(lines[i]);
        if (ind < firstIndent) break;
        const trimmed = lines[i].trim();
        if (!trimmed.startsWith('- ')) break;
        const rest = trimmed.slice(2).trim();
        i++;
        if (rest.includes(':')) {
          const obj = {};
          const colonIdx = rest.indexOf(':');
          const k = rest.slice(0, colonIdx).trim();
          const v = rest.slice(colonIdx + 1).trim();
          obj[k] = v === '' ? parseBlock(ind + 2) : parseScalar(v);
          while (i < lines.length && indentOf(lines[i]) > ind) {
            const subTrimmed = lines[i].trim();
            if (subTrimmed.startsWith('- ')) break;
            const cIdx = subTrimmed.indexOf(':');
            if (cIdx === -1) {
              i++;
              continue;
            }
            const sk = subTrimmed.slice(0, cIdx).trim();
            const sv = subTrimmed.slice(cIdx + 1).trim();
            i++;
            obj[sk] = sv === '' ? parseBlock(indentOf(lines[i - 1]) + 2) : parseScalar(sv);
          }
          arr.push(obj);
        } else {
          arr.push(parseScalar(rest));
        }
      }
      return arr;
    }

    const map = {};
    while (i < lines.length) {
      const ind = indentOf(lines[i]);
      if (ind < firstIndent) break;
      const trimmed = lines[i].trim();
      if (trimmed.startsWith('- ')) break;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx === -1) {
        i++;
        continue;
      }
      const k = trimmed.slice(0, colonIdx).trim();
      const v = trimmed.slice(colonIdx + 1).trim();
      i++;
      if (v === '') {
        if (i < lines.length && indentOf(lines[i]) > ind) {
          map[k] = parseBlock(ind + 1);
        } else {
          map[k] = {};
        }
      } else {
        map[k] = parseScalar(v);
      }
    }
    return map;
  }

  Object.assign(root, parseBlock(0));
  return root;
}

export function parseFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized };
  }
  const yamlText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).replace(/^\n+/, '');
  return { data: parseYamlSubset(yamlText), body };
}

/**
 * Extract a markdown section by exact heading text, ignoring headings inside fenced code blocks.
 */
export function extractSection(markdownBody, headingText) {
  const lines = markdownBody.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  let fenceChar = '';
  let startIdx = -1;
  let startLevel = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const fenceMatch = line.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
      } else if (ch === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      continue;
    }
    if (inFence) continue;

    const hMatch = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (!hMatch) continue;
    const level = hMatch[1].length;
    const title = hMatch[2].trim();

    if (startIdx === -1) {
      if (title === headingText) {
        startIdx = idx;
        startLevel = level;
      }
    } else if (level <= startLevel) {
      return lines.slice(startIdx, idx).join('\n').trimEnd() + '\n';
    }
  }

  if (startIdx === -1) return null;
  return lines.slice(startIdx).join('\n').trimEnd() + '\n';
}

export function sha256Hex(content) {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

function gitCmd(rootDir, args, fallback = '') {
  try {
    return execFileSync('git', args, { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return fallback;
  }
}

function walkDocsCategory(rootDir, dirAbs, relSegments) {
  const entries = readdirSync(dirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const indexFile = join(dirAbs, '_index.md');
  const id = relSegments.length > 0 ? relSegments[relSegments.length - 1] : '';
  const pathStr = relSegments.join('/');

  let catMeta = { title: id ? id.charAt(0).toUpperCase() + id.slice(1) : '', description: '' };
  let indexDocNode = null;
  if (relSegments.length > 0 && existsSync(indexFile)) {
    const raw = readFileSync(indexFile, 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const relFile = posix.join('docs', ...relSegments, '_index.md');
    const updated = gitCmd(rootDir, ['log', '-1', '--format=%cs', '--', relFile]) || new Date().toISOString().slice(0, 10);
    catMeta = {
      title: data.title || catMeta.title,
      description: data.description || '',
      use_cases: data.use_cases,
      aliases: Array.isArray(data.aliases) ? data.aliases : undefined,
      source: { file: relFile },
      sha256: sha256Hex(raw),
      updated,
    };
    if (Array.isArray(data.sections) && data.sections.length > 0) {
      catMeta.sections = data.sections;
    }
    indexDocNode = { raw, data, body, relFile };
  }

  const children = [];
  if (indexDocNode && Array.isArray(indexDocNode.data.sections)) {
    for (const sec of indexDocNode.data.sections) {
      const extracted = extractSection(indexDocNode.body, sec.heading);
      if (!extracted) {
        throw new Error(`Missing section heading "${sec.heading}" in ${indexDocNode.relFile}`);
      }
      const secNode = {
        kind: 'section',
        id: sec.id,
        path: `${pathStr}/${sec.id}`,
        heading: sec.heading,
        source: { file: indexDocNode.relFile },
      };
      if (sec.use_cases) secNode.use_cases = sec.use_cases;
      if (sec.optional) secNode.optional = true;
      if (sec.when) secNode.when = sec.when;
      children.push(secNode);
    }
  }

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (relSegments.length === 0 && entry.name === 'agents') continue; // Legacy v1 directory kept until Phase 2 deploy
    const full = join(dirAbs, entry.name);
    if (entry.isDirectory()) {
      children.push(walkDocsCategory(rootDir, full, [...relSegments, entry.name]));
    } else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== '_index.md') {
      const docId = entry.name.slice(0, -3);
      const docPath = [...relSegments, docId].join('/');
      const relFile = posix.join('docs', ...relSegments, entry.name);
      const raw = readFileSync(full, 'utf8');
      const { data, body } = parseFrontmatter(raw);
      const updated = gitCmd(rootDir, ['log', '-1', '--format=%cs', '--', relFile]) || new Date().toISOString().slice(0, 10);

      const docNode = {
        kind: 'doc',
        id: docId,
        path: docPath,
        title: data.title || docId,
        description: data.description || '',
        use_cases: data.use_cases || '',
        ...(Array.isArray(data.aliases) && data.aliases.length > 0 ? { aliases: data.aliases } : {}),
        ...(data.optional ? { optional: true } : {}),
        ...(data.when ? { when: data.when } : {}),
        source: { file: relFile },
        sha256: sha256Hex(raw),
        updated,
      };

      if (Array.isArray(data.sections) && data.sections.length > 0) {
        docNode.children = [];
        for (const sec of data.sections) {
          const extracted = extractSection(body, sec.heading);
          if (!extracted) {
            throw new Error(`Missing section heading "${sec.heading}" in ${relFile}`);
          }
          const secNode = {
            kind: 'section',
            id: sec.id,
            path: `${docPath}/${sec.id}`,
            heading: sec.heading,
            source: { file: relFile },
          };
          if (sec.use_cases) secNode.use_cases = sec.use_cases;
          if (sec.optional) secNode.optional = true;
          if (sec.when) secNode.when = sec.when;
          docNode.children.push(secNode);
        }
      }

      children.push(docNode);
    }
  }

  if (relSegments.length === 0) return children;

  const node = {
    kind: 'category',
    id,
    path: pathStr,
    title: catMeta.title,
    ...(catMeta.description ? { description: catMeta.description } : {}),
    ...(catMeta.use_cases ? { use_cases: catMeta.use_cases } : {}),
    ...(catMeta.aliases && catMeta.aliases.length > 0 ? { aliases: catMeta.aliases } : {}),
    ...(catMeta.source ? { source: catMeta.source } : {}),
    ...(catMeta.sha256 ? { sha256: catMeta.sha256 } : {}),
    ...(catMeta.updated ? { updated: catMeta.updated } : {}),
    children,
  };
  return node;
}

function flattenNodes(nodes, out = []) {
  for (const n of nodes) {
    out.push(n);
    if (Array.isArray(n.children)) flattenNodes(n.children, out);
  }
  return out;
}

function renderLlmsTxt(tree) {
  const lines = [
    '# Q-ID & Platform Agent Docs',
    '',
    '> Fetchable `AGENTS.md`-style references for Q-ID (`https://id.qrofessor.com`) and `@keyvanarasteh/qid-*` (`0.2.0`).',
    '',
  ];
  const optionalLines = [];

  for (const cat of tree) {
    if (cat.kind !== 'category') continue;
    lines.push(`## ${cat.title}`);
    lines.push('');
    if (cat.source && cat.description) {
      lines.push(`- [${cat.title}](${BASE_URL}/${cat.path}.md): ${cat.description}`);
    }
    for (const child of cat.children || []) {
      if (child.kind === 'section') continue;
      const targetUrl = `${BASE_URL}/${child.path}.md`;
      const desc = child.when ? `${child.description} (If ${child.when.replace(/^if\s+/i, '')}, read this.)` : child.description;
      const line = `- [${child.title}](${targetUrl}): ${desc}`;
      if (child.optional) {
        optionalLines.push(line);
      } else {
        lines.push(line);
      }
      for (const sec of child.children || []) {
        if (sec.kind === 'section' && sec.when) {
          const secLine = `- [${child.title}: ${sec.heading}](${BASE_URL}/${sec.path}.md): Read ${sec.when}.`;
          if (sec.optional) optionalLines.push(secLine);
          else lines.push(secLine);
        }
      }
    }
    lines.push('');
  }

  if (optionalLines.length > 0) {
    lines.push('## Optional');
    lines.push('');
    lines.push(...optionalLines);
    lines.push('');
  }

  return lines.join('\n');
}

function renderLlmsFullTxt(rootDir, tree) {
  const all = flattenNodes(tree).filter((n) => (n.kind === 'doc' || n.kind === 'category') && n.source?.file);
  const chunks = [
    '<!-- Generated by tools/build.mjs; do not edit by hand -->',
    '# Q-ID & Platform Agent Docs (Full)',
    '',
  ];
  for (const node of all) {
    const raw = readFileSync(join(rootDir, node.source.file), 'utf8');
    const { body } = parseFrontmatter(raw);
    chunks.push(`---`);
    chunks.push(`PATH: ${node.path}`);
    chunks.push(`TITLE: ${node.title}`);
    chunks.push(`URL: ${BASE_URL}/${node.path}.md`);
    chunks.push(`---`);
    chunks.push('');
    chunks.push(body.trim());
    chunks.push('');
  }
  return chunks.join('\n');
}

function buildQidAuthReferences(rootDir, tree) {
  const refs = new Map();
  const qidCat = tree.find((n) => n.kind === 'category' && n.id === 'qid');
  const pkgCat = tree.find((n) => n.kind === 'category' && n.id === 'packages');
  const pkgDocs = (pkgCat?.children || []).filter((n) => n.kind === 'doc');

  // 1. concepts.md
  const qidFiles = ['docs/qid/_index.md', 'docs/qid/scopes-and-roles.md', 'docs/qid/two-factor.md'];
  const conceptParts = [
    '# Q-ID Concepts',
    '',
    `> Source: ${BASE_URL}/qid.md`,
    `> Package: Q-ID Issuer`,
    `> Last changed: ${qidCat?.updated || '2026-12-14'}`,
    '',
  ];
  for (const rel of qidFiles) {
    const full = join(rootDir, rel);
    if (!existsSync(full)) continue;
    const { data, body } = parseFrontmatter(readFileSync(full, 'utf8'));
    conceptParts.push(`## ${data.title || rel}`, '', body.trim(), '');
  }
  refs.set('skills/qid-auth/references/concepts.md', conceptParts.join('\n'));

  // 2. rules-that-bite.md
  const biteParts = [
    '# Q-ID Rules That Bite',
    '',
    `> Source: ${BASE_URL}/packages.md`,
    `> Package: @keyvanarasteh/qid-* 0.2.0`,
    `> Last changed: ${pkgCat?.updated || '2026-12-14'}`,
    '',
  ];
  for (const doc of pkgDocs) {
    const raw = readFileSync(join(rootDir, doc.source.file), 'utf8');
    const { body } = parseFrontmatter(raw);
    const sec = extractSection(body, 'Rules that bite');
    if (sec) {
      biteParts.push(`### ${doc.title}`, '', sec.replace(/^##\s+Rules that bite\s*\n+/, '').trim(), '');
    }
  }
  refs.set('skills/qid-auth/references/rules-that-bite.md', biteParts.join('\n'));

  // 3. Per-package references
  const lookupLines = [
    '<!-- Generated by tools/build.mjs; do not edit by hand -->',
    '# qid-auth Reference Lookup',
    '',
    '- `concepts.md`: Q-ID issuer, endpoints, scopes, RBAC claims, and step-up MFA',
    '- `rules-that-bite.md`: Critical invariants across all `@keyvanarasteh/qid-*` packages',
  ];
  for (const doc of pkgDocs) {
    const raw = readFileSync(join(rootDir, doc.source.file), 'utf8');
    const { body } = parseFrontmatter(raw);
    const content = [
      `# ${doc.title}`,
      '',
      `> Source: ${BASE_URL}/${doc.path}.md`,
      `> Package: ${doc.title} 0.2.0`,
      `> Last changed: ${doc.updated}`,
      '',
      body.trim(),
      '',
    ].join('\n');
    refs.set(`skills/qid-auth/references/${doc.id}.md`, content);
    lookupLines.push(`- \`${doc.id}.md\`: ${doc.description}`);
  }
  refs.set('skills/qid-auth/references/lookup.md', lookupLines.join('\n') + '\n');

  return refs;
}

function collectSkillFiles(skillDirAbs, relPrefix = '') {
  const out = [];
  for (const entry of readdirSync(skillDirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) continue;
    const full = join(skillDirAbs, entry.name);
    const rel = relPrefix ? posix.join(relPrefix, entry.name) : entry.name;
    if (entry.isDirectory()) {
      out.push(...collectSkillFiles(full, rel));
    } else if (entry.isFile()) {
      out.push({ rel, full });
    }
  }
  return out;
}

function buildSkills(rootDir, tree, outputs) {
  const skillsDir = join(rootDir, 'skills');
  if (!existsSync(skillsDir)) return;

  if (existsSync(join(skillsDir, 'qid-auth'))) {
    const refs = buildQidAuthReferences(rootDir, tree);
    for (const [rel, content] of refs) {
      outputs.set(rel, content);
    }
  }

  const discoverySkills = [];
  const skillDirs = readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const dirEntry of skillDirs) {
    const name = dirEntry.name;
    const skillDirAbs = join(skillsDir, name);
    const skillMdPath = join(skillDirAbs, 'SKILL.md');
    if (!existsSync(skillMdPath)) continue;

    const skillMdRaw = readFileSync(skillMdPath, 'utf8');
    const { data, body } = parseFrontmatter(skillMdRaw);
    const description = String(data.description || '');
    const skillSha = sha256Hex(skillMdRaw);

    // Generated agent entry files
    const entryBanner = '<!-- Generated by tools/build.mjs; do not edit by hand -->\n\n';
    const entryBody = entryBanner + body.trim() + '\n';
    outputs.set(`skills/${name}/AGENTS.md`, entryBody);
    outputs.set(`skills/${name}/GEMINI.md`, entryBody);
    outputs.set(`skills/${name}/.cursorrules`, entryBody);

    // Collect all files (on disk + pending in outputs for this skill)
    const fileMap = new Map();
    for (const f of collectSkillFiles(skillDirAbs)) {
      fileMap.set(f.rel, readFileSync(f.full, 'utf8'));
    }
    const skillPrefix = `skills/${name}/`;
    for (const [outRel, outContent] of outputs) {
      if (outRel.startsWith(skillPrefix)) {
        fileMap.set(outRel.slice(skillPrefix.length), outContent);
      }
    }

    const manifestFiles = [...fileMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([rel, content]) => ({
        path: rel,
        kind: rel === 'SKILL.md' ? 'skill' : rel.startsWith('references/') ? 'reference' : rel.startsWith('scripts/') ? 'script' : 'entry',
        size: Buffer.byteLength(content, 'utf8'),
        sha256: sha256Hex(content),
      }));

    let archiveMeta = null;
    if (manifestFiles.length > 1) {
      const archiveRel = `dist/skills/${name}.tar.gz`;
      const archiveBuf = createDeterministicTarGz(
        [...fileMap.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([rel, content]) => ({ name: rel, data: Buffer.from(content, 'utf8') }))
      );
      const archiveSha = sha256Hex(archiveBuf);
      outputs.set(archiveRel, archiveBuf);
      archiveMeta = {
        file: `${name}.tar.gz`,
        path: archiveRel,
        size: archiveBuf.length,
        sha256: archiveSha,
      };
    }

    const manifestRel = `dist/skills/${name}.manifest.json`;
    outputs.set(
      manifestRel,
      JSON.stringify({
        name,
        description,
        sha256: skillSha,
        ...(archiveMeta ? { archive: archiveMeta } : {}),
        files: manifestFiles,
      }, null, 2) + '\n'
    );

    discoverySkills.push(archiveMeta ? {
      name,
      type: 'archive',
      description,
      url: `${SKILLS_BASE_URL}/${name}/${archiveMeta.file}`,
      digest: `sha256:${archiveMeta.sha256}`,
    } : {
      name,
      type: 'skill-md',
      description,
      url: `${SKILLS_BASE_URL}/${name}/SKILL.md`,
      digest: `sha256:${skillSha}`,
    });

    tree.push({
      kind: 'skill',
      id: name,
      path: `skills/${name}`,
      title: name,
      description,
      use_cases: description,
      manifest: manifestRel,
      sha256: skillSha,
    });
  }

  outputs.set(
    'dist/agent-skills-index.json',
    JSON.stringify({ $schema: SKILLS_DISCOVERY_SCHEMA, skills: discoverySkills }, null, 2) + '\n'
  );
}

export function buildAll(rootDir, { check = false } = {}) {
  const docsDir = join(rootDir, 'docs');
  const tree = existsSync(docsDir) ? walkDocsCategory(rootDir, docsDir, []) : [];

  const linksPath = join(rootDir, 'links.yaml');
  if (existsSync(linksPath)) {
    const parsed = parseYamlSubset(readFileSync(linksPath, 'utf8'));
    if (Array.isArray(parsed.links) && parsed.links.length > 0) {
      let reposCat = tree.find((n) => n.kind === 'category' && n.id === 'repos');
      if (!reposCat) {
        reposCat = { kind: 'category', id: 'repos', path: 'repos', title: 'Linked Repositories', children: [] };
        tree.push(reposCat);
      }
      for (const link of parsed.links) {
        reposCat.children.push({
          kind: 'link',
          id: link.id,
          path: link.path || `repos/${link.id}`,
          title: link.title,
          description: link.description,
          use_cases: link.use_cases || '',
          ...(link.optional ? { optional: true } : {}),
          ...(link.when ? { when: link.when } : {}),
          source: { repo: link.repo, branch: link.branch || 'main', file: link.file || 'AGENTS.md' },
        });
      }
    }
  }

  const outputs = new Map();
  buildSkills(rootDir, tree, outputs);

  const allNodes = flattenNodes(tree);
  const maxUpdated = allNodes
    .map((n) => n.updated || '')
    .filter(Boolean)
    .sort()
    .pop() || new Date().toISOString().slice(0, 10);

  const indexObj = {
    version: 2,
    baseUrl: BASE_URL,
    generated: `${maxUpdated}T00:00:00Z`,
    source: { repo: DEFAULT_REPO },
    tree,
  };

  outputs.set('dist/index.json', JSON.stringify(indexObj, null, 2) + '\n');
  outputs.set('dist/llms.txt', renderLlmsTxt(tree));
  outputs.set('dist/llms-full.txt', renderLlmsFullTxt(rootDir, tree));

  if (check) {
    const diffs = [];
    for (const [rel, expected] of outputs) {
      const full = join(rootDir, rel);
      if (!existsSync(full)) {
        diffs.push(rel);
        continue;
      }
      if (Buffer.isBuffer(expected)) {
        if (!readFileSync(full).equals(expected)) {
          diffs.push(rel);
        }
      } else if (readFileSync(full, 'utf8') !== expected) {
        diffs.push(rel);
      }
    }
    if (diffs.length > 0) {
      throw new Error(`dist/ or generated skill files are out of date: ${diffs.join(', ')}. Run: node tools/build.mjs`);
    }
    return { outputs, changed: false };
  }

  for (const [rel, content] of outputs) {
    const full = join(rootDir, rel);
    mkdirSync(resolve(full, '..'), { recursive: true });
    if (Buffer.isBuffer(content)) {
      writeFileSync(full, content);
    } else {
      writeFileSync(full, content, 'utf8');
    }
  }
  return { outputs, changed: true };
}

function createDeterministicTarGz(entries) {
  const blocks = [];
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, 'utf8');
    if (nameBytes.length > 100) {
      throw new Error(`Tar entry name too long (>100 bytes): ${name}`);
    }
    const header = Buffer.alloc(512, 0);
    nameBytes.copy(header, 0);
    header.write('0000644\0', 100, 'ascii');
    header.write('0000000\0', 108, 'ascii');
    header.write('0000000\0', 116, 'ascii');
    header.write(data.length.toString(8).padStart(11, '0') + '\0', 124, 'ascii');
    header.write('00000000000\0', 136, 'ascii');
    header.fill(0x20, 148, 156); // checksum placeholder
    header.write('0', 156, 'ascii');
    header.write('ustar\0', 257, 'ascii');
    header.write('00', 263, 'ascii');
    let sum = 0;
    for (let i = 0; i < 512; i++) sum += header[i];
    header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 'ascii');
    blocks.push(header);
    blocks.push(data);
    const rem = data.length % 512;
    if (rem !== 0) {
      blocks.push(Buffer.alloc(512 - rem, 0));
    }
  }
  blocks.push(Buffer.alloc(1024, 0));
  return gzipSync(Buffer.concat(blocks), { level: 9 });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rootDir = resolve(import.meta.dirname, '..');
  const check = process.argv.includes('--check');
  try {
    buildAll(rootDir, { check });
    console.log(check ? 'build --check OK' : 'dist/ built successfully');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
