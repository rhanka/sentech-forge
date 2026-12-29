#!/usr/bin/env node
/**
 * Generate weekly development metrics for top-ai-ideas-fullstack.
 *
 * Metrics mirror:
 * - make cloc
 * - make test-cloc
 * - make test-count
 *
 * Output:
 * - src/content/blog/data/top-ai-ideas-weekly-metrics.csv
 * - src/content/blog/data/top-ai-ideas-weekly-graph.csv
 *
 * Node port of scripts/generate_weekly_dev_metrics.py.
 *
 * Usage:
 *   node scripts/generate-weekly-dev-metrics.mjs [SOURCE_REPO] [OUTPUT_DIR]
 *
 * SOURCE_REPO defaults to $TOP_AI_IDEAS_REPO, then to
 * /home/antoinefa/src/top-ai-ideas-fullstack. OUTPUT_DIR defaults to
 * $WEEKLY_METRICS_OUT, then to <this repository>/src/content/blog/data
 * (resolved from this script's location).
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = fs.realpathSync(path.join(SCRIPT_DIR, '..'));

export const DEFAULT_SOURCE_REPO = '/home/antoinefa/src/top-ai-ideas-fullstack';
export const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'src', 'content', 'blog', 'data');

export const TEST_PATTERN =
  /(^|[^A-Za-z0-9_])(test|it)(\.(skip|only|each|concurrent|fails|todo|fixme))*\s*\(/gm;

export const FULL_FIELDS = [
  'iso_week',
  'commit_date',
  'commit_sha',
  'cloc_total',
  'test_cloc',
  'test_count_files',
  'test_count_cases',
  'ui_test_files',
  'ui_test_cases',
  'api_unit_test_files',
  'api_unit_test_cases',
  'api_ai_test_files',
  'api_ai_test_cases',
  'e2e_test_files',
  'e2e_test_cases',
];

export const GRAPH_FIELDS = [
  'iso_week',
  'commit_date',
  'cloc_total',
  'test_cloc',
  'test_count_files',
  'test_count_cases',
];

/** Run a command with an argument array (no shell), return stdout as text. */
export function run(cmd, cwd = undefined) {
  try {
    const options = { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 };
    if (cwd !== undefined) options.cwd = cwd;
    return execFileSync(cmd[0], cmd.slice(1), options);
  } catch (error) {
    const detail = [error.stdout, error.stderr]
      .map((part) => (part ? part.toString() : ''))
      .join('')
      .trim();
    const suffix = detail ? `: ${detail}` : '';
    throw new Error(`Command failed: ${cmd.join(' ')}${suffix}`);
  }
}

/**
 * ISO-8601 week of a calendar date, exactly like Python date.isocalendar():
 * weeks start on Monday, and the week-year is the year of the Thursday of
 * the current week (so week-years differ from calendar years around 1 Jan).
 * Returns { isoYear, week }.
 */
export function getIsoWeek(year, month, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  const dayNum = (date.getUTCDay() + 6) % 7; // Monday = 0, Sunday = 6

  const thursday = new Date(date.getTime());
  thursday.setUTCDate(thursday.getUTCDate() - dayNum + 3);
  const isoYear = thursday.getUTCFullYear();

  const jan4 = new Date(0);
  jan4.setUTCHours(0, 0, 0, 0);
  jan4.setUTCFullYear(isoYear, 0, 4);
  const jan4DayNum = (jan4.getUTCDay() + 6) % 7;
  const firstThursday = new Date(jan4.getTime());
  firstThursday.setUTCDate(4 - jan4DayNum + 3);

  const week = 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / 604800000);
  return { isoYear, week };
}

/** Format a "YYYY-MM-DD" date string as ISO week "YYYY-Www" (Python %02d). */
export function isoWeekKey(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  const { isoYear, week } = getIsoWeek(Number(match[1]), Number(match[2]), Number(match[3]));
  return `${isoYear}-W${String(week).padStart(2, '0')}`;
}

/** Return ISO-week -> [last_commit_date_in_week, commit_sha] as a Map. */
export function getWeekCommits(repoPath) {
  const log = run([
    'git',
    '-C',
    repoPath,
    'log',
    '--reverse',
    '--date=short',
    '--pretty=format:%H|%cd',
  ]);

  const weeks = new Map();
  for (const rawLine of log.split('\n')) {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
    if (line === '') continue;
    const sep = line.indexOf('|');
    const sha = line.slice(0, sep);
    const dateStr = line.slice(sep + 1);
    weeks.set(isoWeekKey(dateStr), [dateStr, sha]);
  }
  return weeks;
}

/** Parse an integer like Python int(): surrounding whitespace is allowed. */
export function parsePythonInt(text) {
  const trimmed = String(text).trim();
  if (!/^[+-]?\d+$/.test(trimmed)) {
    throw new Error(`invalid literal for int() with base 10: ${JSON.stringify(text)}`);
  }
  return Number(trimmed);
}

/** Minimal CSV reader (comma, double-quoted fields, \r\n or \n endings). */
export function parseCsvText(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let fieldStarted = false;
  const pushField = () => {
    row.push(field);
    field = '';
    fieldStarted = false;
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && !fieldStarted) {
      inQuotes = true;
      fieldStarted = true;
    } else if (ch === ',') {
      pushField();
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      pushRow();
    } else if (ch === '\n') {
      pushRow();
    } else {
      field += ch;
      fieldStarted = true;
    }
  }
  if (fieldStarted || field !== '' || row.length > 0) pushRow();
  return rows;
}

export function clocCode(snapshotRoot, targets) {
  const existingTargets = targets.filter((p) => fs.existsSync(path.join(snapshotRoot, p)));
  if (existingTargets.length === 0) {
    return 0;
  }

  const output = run([
    'cloc',
    '--csv',
    '--quiet',
    '--not-match-f=(package.*\\.json|.*_snapshot\\.json)$',
    ...existingTargets.map((p) => path.join(snapshotRoot, p)),
  ]);

  for (const row of parseCsvText(output)) {
    if (row.length >= 5 && row[1] === 'SUM') {
      return parsePythonInt(row[4]);
    }
  }
  throw new Error('Unable to parse cloc SUM line');
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    } else if (entry.isSymbolicLink()) {
      try {
        if (fs.statSync(full).isFile()) out.push(full);
      } catch {
        // Broken symlink: Python's is_file() is false for it too.
      }
    }
  }
  return out;
}

function toPosixRelative(snapshotRoot, filePath) {
  return path.relative(snapshotRoot, filePath).split(path.sep).join('/');
}

export function iterFiles(snapshotRoot, scope) {
  const isTestFile = (filePath) => {
    const name = path.basename(filePath);
    return name.endsWith('.test.ts') || name.endsWith('.spec.ts');
  };

  if (scope === 'ui') {
    const base = path.join(snapshotRoot, 'ui', 'tests');
    if (!fs.existsSync(base)) {
      return [];
    }
    return walkFiles(base).filter((filePath) => isTestFile(filePath));
  }

  if (scope === 'api_unit') {
    const base = path.join(snapshotRoot, 'api', 'tests');
    if (!fs.existsSync(base)) {
      return [];
    }
    return walkFiles(base).filter((filePath) => {
      const rel = toPosixRelative(snapshotRoot, filePath);
      if (rel.startsWith('api/tests/ai/')) {
        return false;
      }
      return isTestFile(filePath);
    });
  }

  if (scope === 'api_ai') {
    const base = path.join(snapshotRoot, 'api', 'tests', 'ai');
    if (!fs.existsSync(base)) {
      return [];
    }
    return walkFiles(base).filter((filePath) => isTestFile(filePath));
  }

  if (scope === 'e2e') {
    const base = path.join(snapshotRoot, 'e2e', 'tests');
    if (!fs.existsSync(base)) {
      return [];
    }
    return walkFiles(base).filter((filePath) => {
      if (!path.basename(filePath).endsWith('.spec.ts')) {
        return false;
      }
      const rel = toPosixRelative(snapshotRoot, filePath);
      if (rel.startsWith('e2e/tests/fixtures/') || rel.startsWith('e2e/tests/helpers/')) {
        return false;
      }
      return true;
    });
  }

  throw new Error(`Unknown scope: ${scope}`);
}

/** Count test cases (TEST_PATTERN matches) in a text content. */
export function countTestCases(content) {
  return [...content.matchAll(TEST_PATTERN)].length;
}

/** Return [files, cases] for a scope of a snapshot tree. */
export function countTests(snapshotRoot, scope) {
  let files = 0;
  let cases = 0;
  for (const filePath of iterFiles(snapshotRoot, scope)) {
    files += 1;
    const content = fs.readFileSync(filePath, 'utf8');
    cases += countTestCases(content);
  }
  return [files, cases];
}

export function exportCommitSnapshot(repoPath, sha, outDir) {
  let archive;
  try {
    archive = execFileSync('git', ['-C', repoPath, 'archive', sha], {
      maxBuffer: 1024 * 1024 * 1024,
    });
  } catch {
    throw new Error(`Failed to export snapshot for ${sha}`);
  }
  const tar = spawnSync('tar', ['-x', '-C', outDir], { input: archive });
  if (tar.error || tar.status !== 0) {
    throw new Error(`Failed to export snapshot for ${sha}`);
  }
}

function commandOnPath(command) {
  const pathEnv = process.env.PATH ?? '';
  for (const dir of pathEnv.split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, command);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      if (fs.statSync(candidate).isFile()) return true;
    } catch {
      // Not on PATH (yet): keep scanning.
    }
  }
  return false;
}

export function resolveSourceRepo(argv) {
  if (argv[2] !== undefined) return argv[2];
  return process.env.TOP_AI_IDEAS_REPO || DEFAULT_SOURCE_REPO;
}

export function resolveOutDir(argv) {
  if (argv[3] !== undefined) return argv[3];
  return process.env.WEEKLY_METRICS_OUT || DEFAULT_OUT_DIR;
}

function csvEscape(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Write rows like Python csv.DictWriter (excel dialect: \r\n endings). */
export function writeCsv(filePath, fieldnames, rows) {
  const lines = [fieldnames.join(',')];
  for (const row of rows) {
    lines.push(fieldnames.map((field) => csvEscape(row[field])).join(','));
  }
  fs.writeFileSync(filePath, `${lines.join('\r\n')}\r\n`, 'utf8');
}

export function main() {
  const repoPath = resolveSourceRepo(process.argv);
  if (!fs.existsSync(repoPath)) {
    throw new Error(
      `Source repository not found: ${repoPath} ` +
        '(pass its path as first argument or set TOP_AI_IDEAS_REPO)',
    );
  }
  if (!commandOnPath('cloc')) {
    throw new Error(
      'cloc not found on PATH: install cloc (for example: apt install cloc), ' +
        'then re-run this script',
    );
  }
  const outDir = resolveOutDir(process.argv);

  const weeks = getWeekCommits(repoPath);
  fs.mkdirSync(outDir, { recursive: true });

  const fullCsv = path.join(outDir, 'top-ai-ideas-weekly-metrics.csv');
  const graphCsv = path.join(outDir, 'top-ai-ideas-weekly-graph.csv');

  const rows = [];
  for (const [isoWeek, [dateStr, sha]] of weeks) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'top-ai-weekly-'));
    try {
      exportCommitSnapshot(repoPath, sha, tmpDir);

      const totalSloc = clocCode(tmpDir, ['.']);
      const testSloc = clocCode(tmpDir, ['api/tests', 'ui/tests', 'e2e/tests']);

      const [uiFiles, uiCases] = countTests(tmpDir, 'ui');
      const [apiUnitFiles, apiUnitCases] = countTests(tmpDir, 'api_unit');
      const [apiAiFiles, apiAiCases] = countTests(tmpDir, 'api_ai');
      const [e2eFiles, e2eCases] = countTests(tmpDir, 'e2e');

      const testFiles = uiFiles + apiUnitFiles + apiAiFiles + e2eFiles;
      const testCases = uiCases + apiUnitCases + apiAiCases + e2eCases;

      rows.push({
        iso_week: isoWeek,
        commit_date: dateStr,
        commit_sha: sha,
        cloc_total: totalSloc,
        test_cloc: testSloc,
        test_count_files: testFiles,
        test_count_cases: testCases,
        ui_test_files: uiFiles,
        ui_test_cases: uiCases,
        api_unit_test_files: apiUnitFiles,
        api_unit_test_cases: apiUnitCases,
        api_ai_test_files: apiAiFiles,
        api_ai_test_cases: apiAiCases,
        e2e_test_files: e2eFiles,
        e2e_test_cases: e2eCases,
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  writeCsv(fullCsv, FULL_FIELDS, rows);
  writeCsv(graphCsv, GRAPH_FIELDS, rows);

  console.log(`Generated ${fullCsv}`);
  console.log(`Generated ${graphCsv}`);
  console.log(`Weeks: ${rows.length}`);
  if (rows.length > 0) {
    console.log(`Range: ${rows[0].iso_week} -> ${rows[rows.length - 1].iso_week}`);
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
