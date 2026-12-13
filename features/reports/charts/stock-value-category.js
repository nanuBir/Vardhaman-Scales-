// 4f. Stock value by category (horizontal bars, mobile friendly).
import { baseChartOptions, formatCompactCurrency, withAlpha } from "./chart-utils.js";

export const meta = {
  id: "stock-value",
  title: "Stock value by category",
  sub: "Retail value on shelf",
  info: "Selling value of stock currently on hand, grouped by category. Large bars mean cash locked in inventory — check the ABC analysis for slow movers.",
  group: "inventory",
  height: 300
};

export function render(card, ctx) {
  const map = new Map();

  ctx.all.products.forEach((product) => {
    if (product.isDeleted || product.active === false) return;
    const category = product.category || "Uncategorised";
    const value = (Number(product.sellingPrice) || 0) * (Number(product.stockQty) || 0);
    const entry = map.get(category) || { value: 0, units: 0 };
    entry.value += value;
    entry.units += Number(product.stockQty) || 0;
    map.set(category, entry);
  });

  const rows = [...map.entries()]
    .filter(([, entry]) => entry.value > 0)
    .sort((a, b) => b[1].value - a[1].value);

  if (!rows.length) {
    card.setEmpty("No stocked items to value", "Add stock from the Inventory module.");
    return;
  }

  const theme = ctx.theme;
  const labels = rows.map(([category]) => category);
  const values = rows.map(([, entry]) => entry.value);

  card.createChart({
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Stock value",
        data: values,
        backgroundColor: withAlpha(theme.palette[0], 0.82),
        hoverBackgroundColor: theme.palette[0],
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.7
      }]
    },
    options: {
      ...baseChartOptions(theme),
      indexAxis: "y",
      interaction: { mode: "nearest", intersect: true, axis: "y" },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: { display: false },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => {
              const entry = rows[context.dataIndex][1];
              return [
                `Value: ${formatCompactCurrency(entry.value)}`,
                `Units: ${entry.units}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 5, font: { size: 9.5 } }
        },
        y: {
          grid: { display: false },
          ticks: { color: theme.text, font: { size: 10 } }
        }
      }
    }
  }, {
    headers: ["Category", "Stock value", "Units"],
    rows: rows.map(([category, entry]) => [category, entry.value, entry.units])
  });

  const total = values.reduce((a, b) => a + b, 0);
  card.setFooter([
    `${formatCompactCurrency(total)} total`,
    `${rows.length} categories`
  ]);
}
