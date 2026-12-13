// Lightweight SVG sparkline — no chart library needed inside stat cards.
import { cssVar } from "./chart-utils.js";

let sparkCounter = 0;

export function sparklineSvg(values, options = {}) {
  const width = options.width || 92;
  const height = options.height || 30;
  const strokeWidth = options.strokeWidth || 1.6;
  const color = options.color || cssVar("--accent", "#8E2F3F");
  const points = (Array.isArray(values) ? values : []).map((v) => Number(v) || 0);

  if (points.length < 2) {
    return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"></svg>`;
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = 2;
  const innerH = height - pad * 2;

  const xy = points.map((value, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = pad + innerH - ((value - min) / span) * innerH;
    return [Number(x.toFixed(2)), Number(y.toFixed(2))];
  });

  const line = xy.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  const [lastX, lastY] = xy[xy.length - 1];
  sparkCounter += 1;
  const gradientId = `spark-grad-${sparkCounter}`;

  return `
    <svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.30"></stop>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#${gradientId})"></path>
      <path d="${line}" fill="none" stroke="${color}" stroke-width="${strokeWidth}"
            stroke-linecap="round" stroke-linejoin="round"></path>
      <circle cx="${lastX}" cy="${lastY}" r="2" fill="${color}"></circle>
    </svg>
  `;
}
