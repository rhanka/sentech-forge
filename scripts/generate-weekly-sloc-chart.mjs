#!/usr/bin/env node
/**
 * Generate weekly SLOC SVG chart from top-ai-ideas-weekly-graph.csv.
 *
 * Chart content:
 * - bars: weekly cloc_total
 * - line: 4-week trailing moving average
 * - lines: piecewise linear trends (before/after 2025-W51)
 *
 * Node port of scripts/generate_weekly_sloc_chart.py. Geometry, colours,
 * texts and arithmetic mirror the Python original, including Python's
 * number formatting (see formatPython2f and formatThousands).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = fs.realpathSync(path.join(SCRIPT_DIR, '..'));

export const INPUT_CSV = path.join(ROOT, 'src/content/blog/data/top-ai-ideas-weekly-graph.csv');
export const OUTPUT_SVG = path.join(ROOT, 'public/blog/charts/top-ai-ideas-sloc-weekly.svg');
export const SMOOTHING_WINDOW = 4;
export const MODEL_SHIFT_WEEK = '2025-W51';

/**
 * Format a number like Python's f"{value:.2f}".
 *
 * Python rounds the exact binary value of the double half-to-even at two
 * decimal places. Number.prototype.toFixed instead picks the larger
 * candidate on an exact tie, so e.g. 0.125 formats as "0.13" with toFixed
 * but "0.12" in Python (12 is even). Values that are not exact binary ties
 * (2.675 and 1.005 are stored slightly below the decimal tie) agree.
 *
 * Implementation: decompose the double into mantissa * 2**exponent with
 * BigInt, then round mantissa * 100 half-to-even with exact integer
 * arithmetic, so the result matches Python bit for bit.
 */
export function formatPython2f(value) {
  if (Number.isNaN(value)) return 'nan';
  if (value === Infinity) return 'inf';
  if (value === -Infinity) return '-inf';
  const negative = value < 0 || Object.is(value, -0);
  const abs = Math.abs(value);

  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, abs);
  const hi = view.getUint32(0);
  const lo = view.getUint32(4);
  const expBits = (hi >>> 20) & 0x7ff;
  let mantissa = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let exponent;
  if (expBits === 0) {
    // Subnormal (or zero): value = mantissa * 2**-1074.
    exponent = -1074;
  } else {
    mantissa |= 1n << 52n;
    exponent = expBits - 1075;
  }

  // abs * 100 = mantissa * 100 * 2**exponent; round half-to-even to integer.
  const scaled = mantissa * 100n;
  let rounded;
  if (exponent >= 0) {
    rounded = scaled << BigInt(exponent);
  } else {
    const shift = BigInt(-exponent);
    const quotient = scaled >> shift;
    const remainder = scaled - (quotient << shift);
    const half = 1n << (shift - 1n);
    if (remainder > half || (remainder === half && (quotient & 1n) === 1n)) {
      rounded = quotient + 1n;
    } else {
      rounded = quotient;
    }
  }

  const intPart = (rounded / 100n).toString();
  const fracPart = (rounded % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${intPart}.${fracPart}`;
}

/**
 * Format an integer like Python's f"{value:,}" (comma thousands separator).
 * Like Python int(), any fractional part is truncated toward zero.
 */
export function formatThousands(value) {
  const negative = value < 0;
  const digits = Math.abs(Math.trunc(value)).toString(10);
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return negative ? `-${grouped}` : grouped;
}

/** Parse an integer like Python int(): surrounding whitespace is allowed. */
export function parsePythonInt(text) {
  const trimmed = String(text).trim();
  if (!/^[+-]?\d+$/.test(trimmed)) {
    throw new Error(`invalid literal for int() with base 10: ${JSON.stringify(text)}`);
  }
  return Number(trimmed);
}

/**
 * Minimal CSV reader covering what Python's csv module handles for this
 * input: comma delimiter, double-quoted fields with "" escapes, \r\n or
 * \n line endings. Returns an array of rows (arrays of strings).
 */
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

export function readPoints(csvPath) {
  const records = parseCsvText(fs.readFileSync(csvPath, 'utf8')).filter(
    (record) => !(record.length === 1 && record[0] === ''),
  );
  const rows = records.slice(1);
  if (rows.length === 0) {
    throw new Error(`No data rows in ${csvPath}`);
  }
  const header = records[0];
  const weekIndex = header.indexOf('iso_week');
  const totalIndex = header.indexOf('cloc_total');
  const points = [];
  for (const row of rows) {
    if (weekIndex === -1 || totalIndex === -1) {
      throw new Error('CSV must include iso_week and cloc_total columns');
    }
    points.push({ isoWeek: row[weekIndex], clocTotal: parsePythonInt(row[totalIndex]) });
  }
  return points;
}

export function movingAverage(values, window) {
  const smoothed = [];
  for (let idx = 0; idx < values.length; idx++) {
    const start = Math.max(0, idx - window + 1);
    const subset = values.slice(start, idx + 1);
    let sum = 0;
    for (const value of subset) sum += value;
    smoothed.push(sum / subset.length);
  }
  return smoothed;
}

export function linearRegression(values) {
  const n = values.length;
  const xs = Array.from({ length: n }, (_, i) => i);
  let xSum = 0;
  for (const x of xs) xSum += x;
  const xMean = xSum / n;
  let ySum = 0;
  for (const y of values) ySum += y;
  const yMean = ySum / n;

  let denominator = 0;
  for (const x of xs) denominator += (x - xMean) * (x - xMean);
  if (denominator === 0) {
    return [0.0, values[0]];
  }

  let numerator = 0;
  for (let i = 0; i < n; i++) numerator += (xs[i] - xMean) * (values[i] - yMean);
  const slope = numerator / denominator;
  const intercept = yMean - slope * xMean;
  return [slope, intercept];
}

export function niceAxisMax(maxValue, lines = 6) {
  const roughStep = maxValue / lines;
  if (roughStep <= 0) {
    return [1000, 6000];
  }

  const magnitude = 10 ** Math.trunc(Math.floor(Math.log10(roughStep)));
  const normalized = roughStep / magnitude;

  let step;
  if (normalized <= 1) {
    step = 1;
  } else if (normalized <= 2) {
    step = 2;
  } else if (normalized <= 2.5) {
    step = 2.5;
  } else if (normalized <= 5) {
    step = 5;
  } else {
    step = 10;
  }

  const yStep = Math.trunc(step * magnitude);
  let yMax = yStep * lines;
  while (yMax < maxValue) {
    yMax += yStep;
  }
  return [yStep, yMax];
}

export function makeSvg(points) {
  const values = points.map((p) => p.clocTotal);
  const smooth = movingAverage(values, SMOOTHING_WINDOW);
  const weekToIndex = new Map(points.map((p, i) => [p.isoWeek, i]));
  let splitIndex = weekToIndex.has(MODEL_SHIFT_WEEK)
    ? weekToIndex.get(MODEL_SHIFT_WEEK)
    : Math.floor(values.length / 2);
  splitIndex = Math.max(1, Math.min(splitIndex, values.length - 2));

  const preValues = values.slice(0, splitIndex);
  const postValues = values.slice(splitIndex);

  const [preSlope, preIntercept] = linearRegression(preValues);
  const [postSlope, postIntercept] = linearRegression(postValues);

  const preRegStart = preIntercept;
  const preRegEnd = preIntercept + preSlope * (preValues.length - 1);
  const postRegStart = postIntercept;
  const postRegEnd = postIntercept + postSlope * (postValues.length - 1);

  const width = 1360;
  const height = 760;
  const left = 100;
  const right = width - 60;
  const top = 80;
  const bottom = height - 120;
  const plotWidth = right - left;
  const plotHeight = bottom - top;

  const [yStep, yMax] = niceAxisMax(
    Math.max(...values, ...smooth, preRegStart, preRegEnd, postRegStart, postRegEnd) * 1.08,
  );

  const yToPx = (value) => {
    if (yMax === 0) {
      return bottom;
    }
    return bottom - (value / yMax) * plotHeight;
  };

  const slot = plotWidth / points.length;
  const barWidth = slot * 0.72;

  const gridLines = [];
  const yLabels = [];
  for (let tick = 0; tick < yMax + yStep; tick += yStep) {
    const y = yToPx(tick);
    gridLines.push(
      `<line x1="${left}" y1="${formatPython2f(y)}" x2="${right}" y2="${formatPython2f(y)}" stroke="#d7dde5" stroke-width="1" />`,
    );
    yLabels.push(
      `<text x="${left - 16}" y="${formatPython2f(y + 4)}" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="14" fill="#324055">${formatThousands(tick)}</text>`,
    );
  }

  const bars = [];
  for (let idx = 0; idx < values.length; idx++) {
    const x = left + idx * slot + (slot - barWidth) / 2;
    const y = yToPx(values[idx]);
    const barH = Math.max(1.0, bottom - y);
    bars.push(
      `<rect x="${formatPython2f(x)}" y="${formatPython2f(y)}" width="${formatPython2f(barWidth)}" height="${formatPython2f(barH)}" fill="#7aa6d8" opacity="0.9" />`,
    );
  }

  const smoothPoints = smooth
    .map((value, idx) => `${formatPython2f(left + idx * slot + slot / 2)},${formatPython2f(yToPx(value))}`)
    .join(' ');

  const preRegX1 = left + slot / 2;
  const preRegX2 = left + (preValues.length - 1) * slot + slot / 2;
  const preRegY1 = yToPx(preRegStart);
  const preRegY2 = yToPx(preRegEnd);

  const postRegX1 = left + splitIndex * slot + slot / 2;
  const postRegX2 = left + (values.length - 1) * slot + slot / 2;
  const postRegY1 = yToPx(postRegStart);
  const postRegY2 = yToPx(postRegEnd);

  const shiftX = left + splitIndex * slot + slot / 2;

  const xLabels = [];
  const maxLabels = 9;
  const step = Math.max(1, Math.ceil(points.length / maxLabels));
  const showIndexes = new Set();
  for (let i = 0; i < points.length; i += step) showIndexes.add(i);
  showIndexes.add(points.length - 1);

  for (const idx of [...showIndexes].sort((a, b) => a - b)) {
    const x = left + idx * slot + slot / 2;
    const label = points[idx].isoWeek.replaceAll('2025-', '').replaceAll('2026-', '');
    xLabels.push(
      `<text x="${formatPython2f(x)}" y="${bottom + 30}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" fill="#324055">${label}</text>`,
    );
  }

  const subtitle = `Range: ${points[0].isoWeek} to ${points[points.length - 1].isoWeek} | Smoothing window: ${SMOOTHING_WINDOW} weeks`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Weekly SLOC evolution for top-ai-ideas-fullstack</title>
  <desc id="desc">Bars show weekly total SLOC. Orange line shows a 4-week moving average. Dashed lines show pre/post model-shift trends split at 2025-W51.</desc>
  <rect x="0" y="0" width="${width}" height="${height}" fill="#f8fafc" />

  <text x="${left}" y="38" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#0f172a">Top AI Ideas - Weekly SLOC</text>
  <text x="${left}" y="62" font-family="Inter, Arial, sans-serif" font-size="15" fill="#334155">${subtitle}</text>

  ${gridLines.join('')}
  ${yLabels.join('')}

  <line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="#334155" stroke-width="1.2" />
  <line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="#334155" stroke-width="1.2" />

  ${bars.join('')}

  <polyline points="${smoothPoints}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
  <line x1="${formatPython2f(preRegX1)}" y1="${formatPython2f(preRegY1)}" x2="${formatPython2f(preRegX2)}" y2="${formatPython2f(preRegY2)}" stroke="#dc2626" stroke-width="3" stroke-dasharray="10 8" />
  <line x1="${formatPython2f(postRegX1)}" y1="${formatPython2f(postRegY1)}" x2="${formatPython2f(postRegX2)}" y2="${formatPython2f(postRegY2)}" stroke="#0f766e" stroke-width="3" stroke-dasharray="10 8" />
  <line x1="${formatPython2f(shiftX)}" y1="${top}" x2="${formatPython2f(shiftX)}" y2="${bottom}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 6" />
  <text x="${formatPython2f(shiftX + 10)}" y="${top + 20}" font-family="Inter, Arial, sans-serif" font-size="12" fill="#334155">W51: GPT-5.2/5.3 Codex shift</text>

  ${xLabels.join('')}

  <g transform="translate(${right - 330}, ${top + 8})">
    <rect x="0" y="0" width="322" height="122" rx="10" fill="#ffffff" stroke="#d7dde5" />
    <rect x="18" y="18" width="24" height="12" fill="#7aa6d8" opacity="0.9" />
    <text x="52" y="29" font-family="Inter, Arial, sans-serif" font-size="14" fill="#1f2937">Weekly cloc_total</text>
    <line x1="18" y1="50" x2="42" y2="50" stroke="#f59e0b" stroke-width="4" />
    <text x="52" y="54" font-family="Inter, Arial, sans-serif" font-size="14" fill="#1f2937">4-week moving average</text>
    <line x1="18" y1="74" x2="42" y2="74" stroke="#dc2626" stroke-width="3" stroke-dasharray="10 8" />
    <text x="52" y="78" font-family="Inter, Arial, sans-serif" font-size="14" fill="#1f2937">Trend W40-W50</text>
    <line x1="18" y1="98" x2="42" y2="98" stroke="#0f766e" stroke-width="3" stroke-dasharray="10 8" />
    <text x="52" y="102" font-family="Inter, Arial, sans-serif" font-size="14" fill="#1f2937">Trend W51-W08</text>
  </g>
</svg>
`;
}

export function main() {
  const points = readPoints(INPUT_CSV);
  fs.mkdirSync(path.dirname(OUTPUT_SVG), { recursive: true });
  fs.writeFileSync(OUTPUT_SVG, makeSvg(points), 'utf8');
  console.log(`Generated ${OUTPUT_SVG}`);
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
  main();
}
