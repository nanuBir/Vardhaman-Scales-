// 4b. Revenue vs Expense vs Profit combo chart.
import {
  baseChartOptions,
  dayKey,
  formatCompactCurrency,
  withAlpha
} from "./chart-utils.js";
import { horizontalLinePlugin } from "./reference-lines.js";

export const meta = {
  id: "revenue-expense-profit",
  title: "Revenue vs expense vs profit",
  sub: "Combo · bars + profit line",
  info: "Revenue and total outgo (COGS + expenses) as bars, net profit as the line. Weekly buckets keep long ranges readable. Profit is owner-only because it reveals cost.",
  group: "financial",
  height: 300,
  ownerOnly: true
};

function bucketDays(days) {
  if (days.length <= 45) {
    return days.map((d) => ({ key: d.key, label: new Date(`${d.key}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }), revenue: d.revenue, outgo: d.cogs + d.expenses, profit: d.profit }));
  }

  const weeks = new Map();
  days.forEach((day) => {
    const date = new Date(`${day.key}T00:00:00`);
    const monday = new Date(date);
    monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    const key = dayKey(monday);
    if (!weeks.has(key)) {
      weeks.set(key, {
        key,
        label: `w/c ${monday.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`,
        revenue: 0,
        outgo: 0,
        profit: 0
      });
    }
    const bucket = weeks.get(key);
    bucket.revenue += day.revenue;
    bucket.outgo += day.cogs + day.expenses;
    bucket.profit += day.profit;
  });
  return [...weeks.values()];
}

export function render(card, ctx) {
  const buckets = bucketDays(ctx.daily);
  if (!buckets.some((b) => b.revenue > 0 || b.outgo > 0)) {
    card.setEmpty("No revenue or expenses in this range");
    return;
  }

  const theme = ctx.theme;

  card.createChart({
    type: "bar",
    data: {
      labels: buckets.map((b) => b.label),
      datasets: [
        {
          type: "bar",
          label: "Revenue",
          data: buckets.map((b) => b.revenue),
          backgroundColor: withAlpha(theme.palette[0], 0.82),
          hoverBackgroundColor: theme.palette[0],
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.8,
          categoryPercentage: 0.7
        },
        {
          type: "bar",
          label: "Expense (COGS + expenses)",
          data: buckets.map((b) => b.outgo),
          backgroundColor: withAlpha(theme.palette[4], 0.55),
          hoverBackgroundColor: theme.palette[4],
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.8,
          categoryPercentage: 0.7
        },
        {
          type: "line",
          label: "Net profit",
          data: buckets.map((b) => b.profit),
          borderColor: theme.palette[1],
          backgroundColor: withAlpha(theme.palette[1], 0.14),
          borderWidth: 2,
          tension: 0.32,
          pointRadius: 2,
          pointHoverRadius: 5,
          fill: false
        }
      ]
    },
    options: {
      ...baseChartOptions(theme),
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: {
          display: true,
          position: "top",
          align: "end",
          labels: { color: theme.text, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 10, font: { size: 10 } }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.text, autoSkip: true, maxTicksLimit: 10, maxRotation: 0, font: { size: 9.5 } }
        },
        y: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        }
      }
    },
    plugins: [horizontalLinePlugin({ value: 0, color: withAlpha(theme.text, 0.4) })]
  }, {
    headers: ["Bucket", "Revenue", "Expense", "Net profit"],
    rows: buckets.map((b) => [b.key, b.revenue, b.outgo, b.profit])
  });

  const margin = ctx.totals.revenue ? (ctx.totals.profit / ctx.totals.revenue) * 100 : 0;
  card.setFooter([
    `Revenue ${formatCompactCurrency(ctx.totals.revenue)}`,
    `Expense ${formatCompactCurrency(ctx.totals.cogs + ctx.totals.expenses)}`,
    `Margin ${margin.toFixed(1)}%`
  ]);
}
