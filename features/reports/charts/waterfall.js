// 4l. Waterfall — revenue → COGS → expenses → net profit.
import { baseChartOptions, cssVar, formatCompactCurrency, formatPercent, withAlpha } from "./chart-utils.js";
import { waterfallConnectorPlugin } from "./reference-lines.js";

export const meta = {
  id: "waterfall",
  title: "Revenue to net profit",
  sub: "Waterfall bridge",
  info: "How gross revenue turns into net profit: subtract cost of goods sold, then shop expenses. The floating bars show each step's impact; the dashed connectors keep the running total readable.",
  group: "financial",
  height: 300,
  ownerOnly: true
};

export function render(card, ctx) {
  const revenue = ctx.totals.revenue;
  const cogs = ctx.totals.cogs;
  const expenses = ctx.totals.expenses;
  const profit = ctx.totals.profit;

  if (!revenue && !cogs && !expenses) {
    card.setEmpty("No financial activity in this range");
    return;
  }

  const theme = ctx.theme;
  const up = cssVar("--chart-profit", theme.profit);
  const down = cssVar("--chart-loss", theme.loss);

  const afterCogs = revenue - cogs;
  const afterExpenses = afterCogs - expenses;

  const steps = [
    { label: "Revenue", value: revenue, floating: [0, revenue], color: theme.palette[0] },
    { label: "COGS", value: -cogs, floating: [afterCogs, revenue], color: withAlpha(down, 0.85) },
    { label: "Expenses", value: -expenses, floating: [afterExpenses, afterCogs], color: withAlpha(down, 0.5) },
    { label: "Net profit", value: profit, floating: [0, profit], color: profit >= 0 ? withAlpha(up, 0.9) : withAlpha(down, 0.9) }
  ];

  card.createChart({
    type: "bar",
    data: {
      labels: steps.map((step) => step.label),
      datasets: [{
        label: "Amount",
        data: steps.map((step) => step.floating),
        backgroundColor: steps.map((step) => step.color),
        hoverBackgroundColor: steps.map((step) => step.color),
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.56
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
            label: (context) => {
              const step = steps[context.dataIndex];
              return `${formatCompactCurrency(step.value)}`;
            },
            afterBody: (items) => {
              const step = steps[items[0]?.dataIndex];
              if (!step) return [];
              const base = revenue || 1;
              return [`${formatPercent((step.value / base) * 100)} of revenue`];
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
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        }
      }
    },
    plugins: [
      waterfallConnectorPlugin({
        pairs: [[0, 1, revenue], [1, 2, afterCogs], [2, 3, profit]],
        color: withAlpha(theme.text, 0.35)
      })
    ]
  }, {
    headers: ["Step", "Amount", "Running total"],
    rows: [
      ["Revenue", revenue, revenue],
      ["COGS", -cogs, afterCogs],
      ["Expenses", -expenses, afterExpenses],
      ["Net profit", profit, profit]
    ]
  });

  card.setFooter([
    `Margin ${(revenue ? (profit / revenue) * 100 : 0).toFixed(1)}%`,
    `COGS ${(revenue ? (cogs / revenue) * 100 : 0).toFixed(0)}% of revenue`,
    `Expenses ${(revenue ? (expenses / revenue) * 100 : 0).toFixed(0)}% of revenue`
  ]);
}
