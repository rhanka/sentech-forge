// Fails when src/ contains UI code that is not assembled from the Sentropic
// design system: class/style attributes, <style> blocks, inline <svg>, any
// stylesheet other than src/index.css, non-@import rules in src/index.css, or
// imports of lucide / tailwind packages.
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'src');
const failures = [];

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    }),
  );
  return files.flat();
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function report(file, text, index, rule) {
  failures.push(`${path.relative(root, file)}:${lineOf(text, index)} ${rule}`);
}

const files = await walk(srcDir);
const relative = (file) => path.relative(srcDir, file).split(path.sep).join('/');

// 1. Svelte markup: no class=, style=, <style, <svg (comments are ignored).
const markupRules = [
  { pattern: /\bclass(:[\w-]+)?\s*=|\bclass:[\w-]+/g, rule: 'class attribute or directive' },
  { pattern: /\bstyle(:[\w-]+)?\s*=|\bstyle:[\w-]+/g, rule: 'style attribute or directive' },
  { pattern: /<style\b/gi, rule: '<style> block' },
  { pattern: /<svg\b/gi, rule: 'inline <svg>' },
];

for (const file of files.filter((f) => f.endsWith('.svelte'))) {
  const source = await fs.readFile(file, 'utf8');
  const withoutScripts = source
    .replace(/<script\b[\s\S]*?<\/script>/gi, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/<!--[\s\S]*?-->/g, (block) => block.replace(/[^\n]/g, ' '));

  for (const { pattern, rule } of markupRules) {
    for (const match of withoutScripts.matchAll(pattern)) report(file, withoutScripts, match.index, rule);
  }
}

// 2. Stylesheets: only src/index.css, containing nothing but @import rules.
for (const file of files.filter((f) => /\.(css|scss|sass|less|pcss|styl)$/.test(f))) {
  if (relative(file) !== 'index.css') {
    report(file, '', 0, 'stylesheet other than src/index.css');
  }
}

const indexCssPath = path.join(srcDir, 'index.css');
const indexCss = await fs.readFile(indexCssPath, 'utf8').catch(() => null);
if (indexCss === null) {
  failures.push('src/index.css missing');
} else {
  const statements = indexCss
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) {
    if (!/^@import\s+(url\()?["']@sentropic\/design-system-[\w-]+\/[^"']+["']\)?$/.test(statement)) {
      failures.push(`src/index.css: not a design-system @import: ${statement.split('\n')[0]}`);
    }
  }
}

// 3. Imports: no lucide or tailwind packages anywhere in src/.
const forbiddenImport =
  /(?:import\s[^'"]*?from\s*|import\s*\(\s*|import\s*|@import\s+(?:url\()?)["']((?:lucide-svelte|@lucide\/[\w-]+|tailwind[\w-]*|@tailwindcss\/[\w-]+)(?:\/[^"']*)?)["']/g;
for (const file of files.filter((f) => /\.(svelte|ts|js|mjs|css)$/.test(f))) {
  const source = await fs.readFile(file, 'utf8');
  for (const match of source.matchAll(forbiddenImport)) report(file, source, match.index, `forbidden import ${match[1]}`);
}

if (failures.length > 0) {
  console.error('DS-only verification failed:');
  for (const failure of failures) console.error(`  FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`OK - ${files.length} files in src/ use design-system components only`);
}
