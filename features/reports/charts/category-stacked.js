// 4e. Category revenue — stacked bars by month (or day for short ranges).
import { baseChartOptions, dayKey, formatCompactCurrency, withAlpha } from "./chart-utils.js";

export const meta = {
  id: "category-stacked",
  title: "Revenue by category",
  sub: "Stacked bars · top categories",
  info: "Revenue split by product category over time. Stacked bars show which categories grow together and which one carries the month. 'Others' keeps the legend short.",
  group: "sales",
  height: 300
};

export function render(card, ctx) {
  const productsById = new Map(ctx.all.products.map((p) => [p.id, p]));
  const sales = ctx.records.sales.filter((sale) => sale.status !== "Void");

  if (!sales.length) {
    card.setEmpty("No category sales in this range");
    return;
  }

  const bucket = (date) => {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return null;
    if (ctx.days <= 14) return dayKey(d);
    if (ctx.days <= 120) {
      const monday = new Date(d);
      monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return dayKey(monday);
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };

  const labelOf = (key) => {
    if (key.length === 7) {
      return new Date(`${key}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    }
    return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  };

  const buckets = new Map();
  const categoryTotals = new Map();

  sales.forEach((sale) => {
    const bucketKey = bucket(sale.createdAt);
    if (!bucketKey) return;
    if (!buckets.has(bucketKey)) buckets.set(bucketKey, new Map());
    (sale.items || []).forEach((item) => {
      const category = productsById.get(item.productId)?.category || "Uncategorised";
      const value = (Number(item.price) || 0) * (Number(item.qty) || 0);
      const bucketMap = buckets.get(bucketKey);
      bucketMap.set(category, (bucketMap.get(category) || 0) + value);
      categoryTotals.set(category, (categoryTotals.get(category) || 0) + value);
    });
  });

  const topCategories = [...categoryTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category]) => category);

  const labels = [...buckets.keys()].sort();
  const theme = ctx.theme;
  const colors = [
    theme.palette[0],
    theme.palette[1],
    theme.palette[2],
    theme.palette[4],
    theme.palette[3],
    withAlpha(theme.text, 0.35)
  ];

  const series = topCategories.map((category, index) => ({
    label: category,
    data: labels.map((key) => buckets.get(key)?.get(category) || 0),
    backgroundColor: withAlpha(colors[index], 0.9),
    hoverBackgroundColor: colors[index],
    borderWidth: 0,
    stack: "revenue",
    barPercentage: 0.82,
    categoryPercentage: 0.8
  }));

  // Everything outside the top five becomes "Others".
  const others = labels.map((key) => {
    let total = 0;
    buckets.get(key).forEach((value, category) => {
      if (!topCategories.includes(category)) total += value;
    });
    return total;
  });

  if (others.some((v) => v > 0)) {
    series.push({
      label: "Others",
      data: others,
      backgroundColor: withAlpha(colors[5], 0.55),
      hoverBackgroundColor: colors[5],
      borderWidth: 0,
      stack: "revenue",
      barPercentage: 0.82,
      categoryPercentage: 0.8
    });
  }

  card.createChart({
    type: "bar",
    data: { labels: labels.map(labelOf), datasets: series },
    options: {
      ...baseChartOptions(theme),
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: {
          display: true,
          position: "top",
          align: "end",
          labels: { color: theme.text, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 9, font: { size: 9.5 } }
        }
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: theme.text, autoSkip: true, maxTicksLimit: 10, maxRotation: 0, font: { size: 9.5 } }
        },
        y: {
          stacked: true,
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        }
      }
    }
  }, {
    headers: ["Period", ...topCategories, "Others"],
    rows: labels.map((key, i) => [
      key,
      ...topCategories.map((category) => buckets.get(key)?.get(category) || 0),
      others[i]
    ])
  });

  const bucketUnit = ctx.days <= 14 ? "days" : ctx.days <= 120 ? "weeks" : "months";
  card.setFooter([
    `${topCategories.length + (others.some((v) => v > 0) ? 1 : 0)} categories`,
    `${labels.length} ${bucketUnit} shown`
  ]);
}
