// Chart theming — single source of truth for Chart.js colors.
// Reads the burgundy design tokens at runtime (tokens.css is already
// loaded by index.html) so charts follow light/dark theme changes
// without any hardcoded hex values.

function readToken(name, fallback) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

export function getChartTheme() {
  return {
    // Primary series -> accent, then rose, muted wine, warm greys
    palette: [
      readToken("--chart-1", "#8E2F3F"),
      readToken("--chart-2", "#E58AA0"),
      readToken("--chart-3", "#6F2230"),
      readToken("--chart-4", "#8A7A7E"),
      readToken("--chart-5", "#B79CA2")
    ],
    profit: readToken("--chart-profit", "#2E7D32"),
    loss: readToken("--chart-loss", "#D13438"),
    grid: readToken("--chart-grid", "rgba(29,18,20,0.08)"),
    text: readToken("--chart-text", "#6E5A5E")
  };
}

// Applies theme-aware defaults to the global Chart.js instance.
export function applyChartDefaults(ChartLib) {
  if (!ChartLib || !ChartLib.defaults) return;
  const theme = getChartTheme();
  ChartLib.defaults.color = theme.text;
  ChartLib.defaults.font.family =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  ChartLib.defaults.plugins.legend.labels.usePointStyle = true;
  ChartLib.defaults.scales = ChartLib.defaults.scales || {};
  if (ChartLib.defaults.scales.category) {
    ChartLib.defaults.scales.category.grid = { color: theme.grid, drawBorder: false };
  }
}
