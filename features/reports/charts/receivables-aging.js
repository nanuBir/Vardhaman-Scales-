// 4j. Receivables aging — 0-30 / 31-60 / 60+ days.
import { baseChartOptions, cssVar, formatCompactCurrency, withAlpha } from "./chart-utils.js";

export const meta = {
  id: "receivables-aging",
  title: "Receivables aging",
  sub: "Outstanding credit by age",
  info: "Customer dues (unpaid invoice balances) bucketed by how old they are. Anything in 60+ needs a follow-up call today; the amber bucket is your weekly chase list.",
  group: "financial",
  height: 280
};

const BUCKETS = [
  { label: "0–30 days", min: 0, max: 30, token: "--success" },
  { label: "31–60 days", min: 31, max: 60, token: "--warning" },
  { label: "60+ days", min: 61, max: Infinity, token: "--danger" }
];

export function render(card, ctx) {
  const today = new Date();
  const due = ctx.all.sales.filter((sale) =>
    sale.status !== "Void" && !sale.isDeleted && Number(sale.balance) > 0
  );

  if (!due.length) {
    card.setEmpty("No outstanding dues 🎉", "Every invoice in this shop is fully paid.");
    return;
  }

  const buckets = BUCKETS.map((bucket) => ({ ...bucket, amount: 0, count: 0 }));
  let total = 0;

  due.forEach((sale) => {
    const base = sale.dueDate || sale.createdAt;
    const age = Math.max(0, (today - new Date(base)) / 86400000);
    const bucket = buckets.find((b) => age >= b.min && age <= b.max) || buckets[buckets.length - 1];
    bucket.amount += Number(sale.balance) || 0;
    bucket.count += 1;
    total += Number(sale.balance) || 0;
  });

  const theme = ctx.theme;

  card.createChart({
    type: "bar",
    data: {
      labels: buckets.map((b) => b.label),
      datasets: [{
        label: "Outstanding",
        data: buckets.map((b) => b.amount),
        backgroundColor: buckets.map((b) => withAlpha(cssVar(b.token, theme.palette[0]), 0.82)),
        hoverBackgroundColor: buckets.map((b) => cssVar(b.token, theme.palette[0])),
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.6
      }]
    },
    options: {
      ...baseChartOptions(theme),
      interaction: { mode: "nearest", intersect: true },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: { display: false },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => `${formatCompactCurrency(context.parsed.y)} outstanding`,
            afterBody: (items) => {
              const bucket = buckets[items[0]?.dataIndex];
              if (!bucket) return [];
              const pct = total ? (bucket.amount / total) * 100 : 0;
              return [`${bucket.count} invoices`, `${pct.toFixed(0)}% of dues`];
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.text, font: { size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 5, font: { size: 9.5 } }
        }
      }
    }
  }, {
    headers: ["Age bucket", "Outstanding", "Invoices"],
    rows: buckets.map((bucket) => [bucket.label, bucket.amount, bucket.count])
  });

  const worst = buckets[buckets.length - 1];
  card.setFooter([
    `${formatCompactCurrency(total)} receivable`,
    `${due.length} invoices`,
    worst.amount ? `${formatCompactCurrency(worst.amount)} over 60 days` : ""
  ].filter(Boolean));
}
