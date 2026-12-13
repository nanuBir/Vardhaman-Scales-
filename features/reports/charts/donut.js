// Generic doughnut renderer with a centre total (used for payment mix,
// service pipeline and any other share-of-total breakdowns).
import {
  baseChartOptions,
  formatCompactCurrency,
  formatCompactNumber,
  formatPercent
} from "./chart-utils.js";

function centerTextPlugin(title, value, theme) {
  return {
    id: "donut-center",
    afterDraw(chart) {
      const meta = chart.getDatasetMeta(0);
      if (!meta?.data?.length) return;
      const { ctx } = chart;
      const x = meta.data[0].x;
      const y = meta.data[0].y;

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = theme.text;
      ctx.font = "700 16px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
      ctx.fillText(value, x, y - 2);
      ctx.fillStyle = theme.text;
      ctx.globalAlpha = 0.62;
      ctx.font = "600 9px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
      ctx.fillText(title, x, y + 13);
      ctx.restore();
    }
  };
}

export function renderDonut(card, ctx, options) {
  const { segments, centerTitle = "Total", unit = "", csv, valueFormatter } = options;
  const theme = ctx.theme;
  const rows = (segments || []).filter((s) => Number(s.value) > 0);

  if (!rows.length) {
    card.setEmpty(options.emptyMessage || "Nothing to split for this range");
    return;
  }

  const total = rows.reduce((acc, row) => acc + Number(row.value), 0);
  const formatter = valueFormatter || (unit === "count" ? formatCompactNumber : formatCompactCurrency);
  const centerValue = formatter(total);

  const chart = card.createChart({
    type: "doughnut",
    data: {
      labels: rows.map((row) => row.label),
      datasets: [{
        data: rows.map((row) => row.value),
        backgroundColor: rows.map((row) => row.color),
        hoverBackgroundColor: rows.map((row) => row.color),
        borderColor: theme.text,
        borderWidth: 0,
        hoverOffset: 8,
        spacing: 2
      }]
    },
    options: {
      ...baseChartOptions(theme),
      cutout: "64%",
      interaction: { mode: "nearest", intersect: true },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: {
          display: true,
          position: "bottom",
          labels: {
            color: theme.text,
            usePointStyle: true,
            boxWidth: 8,
            boxHeight: 8,
            padding: 10,
            font: { size: 10 }
          }
        },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => {
              const value = Number(context.parsed) || 0;
              const pct = total ? (value / total) * 100 : 0;
              return `${context.label}: ${formatter(value)} (${formatPercent(pct, 1).replace("+", "")})`;
            }
          }
        }
      }
    },
    plugins: [centerTextPlugin(centerTitle, centerValue, theme)]
  }, csv || {
    headers: ["Label", "Value", "Share %"],
    rows: rows.map((row) => [row.label, row.value, ((row.value / total) * 100).toFixed(1)])
  });

  const top = rows.slice().sort((a, b) => b.value - a.value)[0];
  card.setFooter([
    `${rows.length} segments`,
    top ? `Top: ${top.label} (${((top.value / total) * 100).toFixed(0)}%)` : ""
  ].filter(Boolean));

  return chart;
}
