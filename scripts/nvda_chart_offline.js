#!/usr/bin/env node

// Offline fallback: generate a sample NVDA-like last week chart
// without hitting external APIs (e.g., when rate-limited).

const fs = require('fs');
const path = require('path');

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

function buildSvg(points) {
  const width = 800;
  const height = 400;
  const padding = 50;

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
  const title = `NVIDIA (NVDA) sample last week trend`;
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

function main() {
  // Create 5-day synthetic upward-trending data, roughly NVDA-like
  const baseClose = 120.0; // arbitrary base
  const points = [];
  for (let i = 4; i >= 0; i--) {
    const date = getDateNDaysAgo(i);
    // small random-ish delta but generally upward
    const delta = (4 - i) * 3 + (i % 2 === 0 ? 0.5 : -0.7);
    const close = baseClose + delta;
    points.push({ date, close });
  }

  const svg = buildSvg(points);
  const outPath = path.join(__dirname, '..', 'assets', 'nvda-last-week-sample.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  console.log(`Wrote sample chart to ${outPath}`);
}

main();
