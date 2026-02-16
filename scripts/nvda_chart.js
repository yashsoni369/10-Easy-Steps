#!/usr/bin/env node

// Simple Node script to fetch last week of NVDA prices
// and output an SVG line chart to assets/nvda-last-week.svg

const fs = require('fs');
const path = require('path');
const https = require('https');

// Fetch daily data for last ~10 days to ensure 5 trading days
const DAYS_BACK = 10;
const SYMBOL = 'NVDA';

function getDateNDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function formatDateYYYYMMDD(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            resolve(json);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

async function fetchLastWeekData() {
  const end = new Date();
  const start = getDateNDaysAgo(DAYS_BACK);

  // Use Yahoo Finance chart API as a simple, no-auth source
  const period1 = Math.floor(start.getTime() / 1000);
  const period2 = Math.floor(end.getTime() / 1000);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${SYMBOL}?interval=1d&period1=${period1}&period2=${period2}`;

  const json = await fetchJson(url);
  const result = json.chart && json.chart.result && json.chart.result[0];
  if (!result || !result.indicators || !result.indicators.quote) {
    throw new Error('Unexpected response structure from Yahoo Finance');
  }

  const timestamps = result.timestamp || [];
  const quotes = result.indicators.quote[0];
  const closes = quotes.close || [];

  const points = [];
  for (let i = 0; i < timestamps.length; i++) {
    const ts = timestamps[i];
    const close = closes[i];
    if (close == null) continue;
    const date = new Date(ts * 1000);
    points.push({ date, close });
  }

  // Keep only last 5 trading days (or fewer if not available)
  const lastPoints = points.slice(-5);
  return lastPoints;
}

function buildSvg(points) {
  const width = 800;
  const height = 400;
  const padding = 50;

  if (!points.length) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="#0b1120" />
  <text x="50%" y="50%" fill="#e5e7eb" font-family="sans-serif" font-size="24" text-anchor="middle">No NVDA data</text>
</svg>`;
  }

  const closes = points.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);

  const span = max - min || 1;

  const xStep = (width - padding * 2) / Math.max(points.length - 1, 1);

  const coords = points.map((p, i) => {
    const x = padding + i * xStep;
    const norm = (p.close - min) / span;
    const y = height - padding - norm * (height - padding * 2);
    return { x, y };
  });

  const pathD = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');

  const first = points[0];
  const last = points[points.length - 1];
  const title = `NVIDIA (NVDA) last week trend`;
  const subtitle = `${formatDateYYYYMMDD(first.date)} → ${formatDateYYYYMMDD(last.date)}`;

  const xLabels = points
    .map((p, i) => {
      const x = coords[i].x;
      const label = `${p.date.getUTCMonth() + 1}/${p.date.getUTCDate()}`;
      return `<text x="${x.toFixed(1)}" y="${height - padding + 20}" fill="#9ca3af" font-family="sans-serif" font-size="12" text-anchor="middle">${label}</text>`;
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22c55e" />
      <stop offset="100%" stop-color="#4ade80" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="#020617" />
  <g>
    <text x="${padding}" y="${padding - 20}" fill="#e5e7eb" font-family="sans-serif" font-size="20">${title}</text>
    <text x="${padding}" y="${padding}" fill="#9ca3af" font-family="sans-serif" font-size="12">${subtitle}</text>
  </g>
  <g>
    <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="#1f2937" stroke-width="1" />
    <line x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}" stroke="#1f2937" stroke-width="1" />
  </g>
  <g>
    <path d="${pathD}" fill="none" stroke="url(#lineGradient)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </g>
  <g>
    ${coords
      .map(
        (c, i) =>
          `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#22c55e" />`
      )
      .join('\n    ')}
  </g>
  <g>
  ${xLabels}
  </g>
</svg>`;
}

async function main() {
  try {
    const points = await fetchLastWeekData();
    const svg = buildSvg(points);
    const outPath = path.join(__dirname, '..', 'assets', 'nvda-last-week.svg');
    fs.writeFileSync(outPath, svg, 'utf8');
    console.log(`Wrote chart to ${outPath}`);
  } catch (err) {
    console.error('Failed to generate NVDA chart:', err.message || err);
    process.exitCode = 1;
  }
}

main();
