// Shared helpers for every analytics chart (dates, money, colors, CSV).

export function cssVar(name, fallback = "") {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/** Adds alpha to a hex or rgba() color token. */
export function withAlpha(color, alpha) {
  const value = String(color || "").trim();

  if (value.startsWith("#")) {
    const hex = value.length === 4
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : value;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  const rgba = value.match(/rgba?\(([^)]+)\)/);
  if (rgba) {
    const parts = rgba[1].split(",").map((p) => p.trim());
    return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
  }

  return value;
}

/** Picks black or white text for a given bar/background colour. */
export function readableTextColor(color) {
  const value = String(color || "").trim();
  let r = 0;
  let g = 0;
  let b = 0;

  if (value.startsWith("#")) {
    const hex = value.length === 4
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : value;
    r = parseInt(hex.slice(1, 3), 16) || 0;
    g = parseInt(hex.slice(3, 5), 16) || 0;
    b = parseInt(hex.slice(5, 7), 16) || 0;
  } else {
    const match = value.match(/rgba?\(([^)]+)\)/);
    if (!match) return "#ffffff";
    const [rr, gg, bb] = match[1].split(",").map((p) => Number(p.trim()) || 0);
    r = rr;
    g = gg;
    b = bb;
  }

  // Relative luminance (sRGB) — returns dark ink on light fills.
  const lum = [r, g, b]
    .map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);

  return lum > 0.42 ? "#1B1012" : "#ffffff";
}

export function pad(n, len = 2) {
  return String(n).padStart(len, "0");
}
export function dayKey(input) {
  const d = input instanceof Date ? input : new Date(input);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function startOfDay(input) {
  const d = new Date(input);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(input, n) {
  const d = new Date(input);
  d.setDate(d.getDate() + n);
  return d;
}

export function daysBetween(a, b) {
  return Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
}

export function eachDay(start, end) {
  const days = [];
  let cursor = startOfDay(start);
  const last = startOfDay(end);
  while (cursor <= last) {
    days.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function clampDate(input, min, max) {
  const d = new Date(input);
  if (d < min) return new Date(min);
  if (d > max) return new Date(max);
  return d;
}

export function sum(list, fn = (x) => x) {
  return list.reduce((acc, item) => acc + (Number(fn(item)) || 0), 0);
}

export function percentChange(current, previous) {
  if (!previous) return current ? 100 : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function movingAverage(values, window = 7) {
  return values.map((_, i) => {
    const start = Math.max(0, i - window + 1);
    const slice = values.slice(start, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

export function formatCompactCurrency(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}k`;
  return `${sign}₹${Math.round(abs)}`;
}

export function formatCompactNumber(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs >= 10000000) return `${(n / 10000000).toFixed(1)}Cr`;
  if (abs >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n * 10) / 10);
}

export function formatPercent(value, digits = 1) {
  const n = Number(value) || 0;
  return `${n > 0 ? "+" : ""}${n.toFixed(digits)}%`;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function debounce(fn, wait = 180) {
  let timer = null;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  wrapped.cancel = () => clearTimeout(timer);
  return wrapped;
}

export function toCsv(headers, rows) {
  const escapeCell = (cell) => {
    const text = cell === null || cell === undefined ? "" : String(cell);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(","))
  ].join("\n");
}

export function downloadFile(filename, content, mime = "text/csv;charset=utf-8;") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function legendHtml(items) {
  return `<div class="chart-legend">${items
    .map((item) => `<span><i style="background:${item.color}"></i>${escapeHtml(item.label)}</span>`)
    .join("")}</div>`;
}

/** Shared tooltip styling so every chart matches in both themes. */
export function tooltipOptions(theme, valueFormatter) {
  return {
    enabled: true,
    backgroundColor: cssVar("--surface-solid", "#1E0F13"),
    titleColor: cssVar("--text", "#F7ECEE"),
    bodyColor: cssVar("--text", "#F7ECEE"),
    borderColor: cssVar("--glass-border", "rgba(255,150,165,.25)"),
    borderWidth: 1,
    padding: 10,
    cornerRadius: 10,
    displayColors: true,
    boxPadding: 4,
    callbacks: {
      label: (context) => {
        const label = context.dataset?.label ? `${context.dataset.label}: ` : "";
        const raw = context.parsed?.y ?? context.parsed ?? context.raw;
        const value = Array.isArray(raw)
          ? `${valueFormatter(raw[0])} → ${valueFormatter(raw[1])}`
          : valueFormatter(raw);
        return `${label}${value}`;
      }
    }
  };
}

/** Common Chart.js option defaults for our analytics cards. */
export function baseChartOptions(theme, extra = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false, axis: "x" },
    animation: { duration: 750, easing: "easeOutQuart" },
    layout: { padding: { top: 4, right: 6, bottom: 0, left: 0 } },
    plugins: {
      legend: {
        display: false,
        position: "top",
        align: "end",
        labels: {
          color: theme.text,
          usePointStyle: true,
          boxWidth: 8,
          boxHeight: 8,
          padding: 12,
          font: { size: 10.5 }
        }
      },
      tooltip: tooltipOptions(theme, (v) => formatCompactCurrency(v))
    },
    ...extra
  };
}
