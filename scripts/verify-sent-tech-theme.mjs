// Verifies that the site takes the Sent Tech Forge theme straight from the
// published design-system package: no vendored copy, one @import in
// src/index.css, and `data-st-theme="forge"` on the document root.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const checks = [];

function addCheck(name, pass, details = '') {
  checks.push({ name, pass, details });
}

async function readText(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch {
    return null;
  }
}

async function fileExists(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

const root = process.cwd();
const themeSpecifier = '@sentropic/design-system-themes/css/forge.css';
const legacyVendoredThemePath = path.join(root, 'src', 'lib', 'styles', 'sent-tech-forge-theme.css');
const globalCssPath = path.join(root, 'src', 'index.css');
const indexHtmlPath = path.join(root, 'index.html');

let upstreamThemePath = null;
try {
  upstreamThemePath = fileURLToPath(import.meta.resolve(themeSpecifier));
} catch {
  upstreamThemePath = null;
}

const [upstreamThemeCss, globalCss, indexHtml] = await Promise.all([
  upstreamThemePath ? readText(upstreamThemePath) : null,
  readText(globalCssPath),
  readText(indexHtmlPath),
]);

addCheck(
  'published design-system theme readable',
  Boolean(upstreamThemeCss),
  upstreamThemePath ? `${themeSpecifier} (resolved to ${upstreamThemePath})` : `${themeSpecifier} — install @sentropic/design-system-themes`,
);

addCheck(
  'published theme scopes the forge selector',
  Boolean(upstreamThemeCss?.includes('[data-st-theme="forge"]')),
  themeSpecifier,
);

addCheck(
  'global CSS imports the forge theme from the package once',
  (globalCss?.match(/@import\s+(?:url\()?["']@sentropic\/design-system-themes\/css\/forge\.css["']\)?\s*;/g) || []).length === 1,
  'src/index.css',
);

addCheck(
  'no vendored theme copy',
  !(await fileExists(legacyVendoredThemePath)),
  'src/lib/styles/sent-tech-forge-theme.css must not exist',
);

addCheck(
  'no shadcn/Tailwind token bridge in global CSS',
  !/--background\s*:|@apply|@tailwind|@config|@import\s+["']tailwindcss/.test(globalCss ?? ''),
  'src/index.css',
);

addCheck(
  'document root scopes the Forge theme',
  /<html\b[^>]*\bdata-st-theme="forge"/.test(indexHtml ?? ''),
  'index.html',
);

let failed = 0;

for (const check of checks) {
  const status = check.pass ? 'OK  ' : 'FAIL';
  console.log(`${status} - ${check.name}${check.details ? ` (${check.details})` : ''}`);
  if (!check.pass) failed += 1;
}

if (failed > 0) {
  console.error(`Sent Tech theme verification failed with ${failed} issue${failed === 1 ? '' : 's'}`);
  process.exitCode = 1;
}
