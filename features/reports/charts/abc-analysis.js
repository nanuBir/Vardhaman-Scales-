// 4g. ABC analysis of inventory by stock value.
import { baseChartOptions, formatCompactCurrency, withAlpha } from "./chart-utils.js";
import { horizontalLinePlugin } from "./reference-lines.js";

export const meta = {
  id: "abc-analysis",
  title: "ABC analysis",
  sub: "Inventory Pareto · A / B / C classes",
  info: "Products ranked by the capital they hold (purchase price × stock). Class A items (first ~70% of value) need tight control, B is routine and C is low-value tail. The line is cumulative share of stock value.",
  group: "inventory",
  height: 300,
  wide: true,
  ownerOnly: true
};

export function render(card, ctx) {
  const products = ctx.all.products
    .filter((p) => !p.isDeleted && (Number(p.stockQty) || 0) > 0)
    .map((p) => ({
      name: p.name,
      value: (Number(p.purchasePrice) || 0) * (Number(p.stockQty) || 0),
      units: Number(p.stockQty) || 0
    }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);

  if (!products.length) {
    card.setEmpty("No stock value to classify", "Add purchase entries with cost prices first.");
    return;
  }

  const total = products.reduce((acc, p) => acc + p.value, 0);
  let running = 0;
  const cumulative = products.map((p) => {
    running += p.value;
    return (running / total) * 100;
  });
  products.forEach((product, i) => {
    product.share = cumulative[i];
    product.class = cumulative[i] <= 70 ? "A" : cumulative[i] <= 90 ? "B" : "C";
  });

  const theme = ctx.theme;
  const classColor = { A: theme.palette[0], B: theme.palette[1], C: theme.palette[4] };
  const shown = products.slice(0, 14);

  card.createChart({
    type: "bar",
    data: {
      labels: shown.map((p) => p.name),
      datasets: [
        {
          type: "bar",
          label: "Stock value",
          data: shown.map((p) => p.value),
          backgroundColor: shown.map((p) => withAlpha(classColor[p.class], 0.85)),
          hoverBackgroundColor: shown.map((p) => classColor[p.class]),
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.8,
          yAxisID: "y"
        },
        {
          type: "line",
          label: "Cumulative %",
          data: shown.map((p) => p.share),
          borderColor: theme.palette[2],
          borderWidth: 2,
          borderDash: [4, 3],
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.2,
          fill: false,
          yAxisID: "y1"
        }
      ]
    },
    options: {
      ...baseChartOptions(theme),
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: { display: true, position: "top", align: "end", labels: { color: theme.text, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 10, font: { size: 9.5 } } },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => context.dataset.yAxisID === "y1"
              ? `Cumulative: ${context.parsed.y.toFixed(1)}%`
              : `Value: ${formatCompactCurrency(context.parsed.y)}`
          },
          afterBody: (items) => {
            const product = shown[items[0]?.dataIndex];
            return product ? [`Class ${product.class}`, `${product.units} units`] : [];
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: theme.text,
            maxRotation: 0,
            autoSkip: false,
            font: { size: 8.5 },
            callback(value) {
              const label = this.getLabelForValue(value);
              return label.length > 12 ? `${label.slice(0, 11)}…` : label;
            }
          }
        },
        y: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9 } }
        },
        y1: {
          position: "right",
          min: 0,
          max: 100,
          grid: { display: false },
          ticks: { color: withAlpha(theme.palette[2], 0.95), callback: (v) => `${v}%`, maxTicksLimit: 5, font: { size: 9 } }
        }
      }
    },
    plugins: [
      horizontalLinePlugin({ axis: "y1", value: 70, color: withAlpha(theme.palette[0], 0.55), label: "A" }),
      horizontalLinePlugin({ axis: "y1", value: 90, color: withAlpha(theme.palette[1], 0.6), label: "B" })
    ]
  }, {
    headers: ["Rank", "Product", "Class", "Stock value", "Cumulative %", "Units"],
    rows: products.map((p, i) => [i + 1, p.name, p.class, p.value, p.share.toFixed(1), p.units])
  });

  const counts = products.reduce((acc, p) => {
    acc[p.class] = (acc[p.class] || 0) + 1;
    return acc;
  }, {});

  card.setFooter([
    `A ${counts.A || 0} · B ${counts.B || 0} · C ${counts.C || 0} products`,
    `${formatCompactCurrency(total)} at cost`,
    shown.length < products.length ? `Top ${shown.length} shown` : ""
  ].filter(Boolean));
}
