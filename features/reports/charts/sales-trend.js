// 4a. Sales trend line with 7-day moving average (+ optional previous period).
import {
  baseChartOptions,
  formatCompactCurrency,
  movingAverage,
  withAlpha
} from "./chart-utils.js";

export const meta = {
  id: "sales-trend",
  title: "Sales trend",
  sub: "Daily revenue · 7-day moving average",
  info: "Daily billed revenue with a 7-day moving average to smooth weekday noise. Turn on 'Compare previous' in the range bar to see the previous period as a dashed line.",
  group: "sales",
  height: 290,
  wide: true
};

function dayLabel(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export function render(card, ctx) {
  const daily = ctx.daily;
  if (!daily.some((d) => d.salesRevenue > 0)) {
    card.setEmpty("No sales in this range", "Try a wider range or load demo data from Settings.");
    return;
  }

  const theme = ctx.theme;
  const labels = daily.map((d) => dayLabel(d.key));
  const revenue = daily.map((d) => d.salesRevenue);
  const average = movingAverage(revenue, 7);

  const datasets = [
    {
      label: "Revenue",
      data: revenue,
      borderColor: theme.palette[0],
      backgroundColor: withAlpha(theme.palette[0], 0.12),
      borderWidth: 2,
      tension: 0.35,
      pointRadius: 0,
      pointHoverRadius: 4,
      fill: true
    },
    {
      label: "7-day average",
      data: average,
      borderColor: theme.palette[1],
      borderWidth: 2,
      borderDash: [5, 4],
      tension: 0.35,
      pointRadius: 0,
      pointHoverRadius: 3,
      fill: false
    }
  ];

  if (ctx.compare) {
    const prev = ctx.prevDaily;
    if (prev.length) {
      const padded = new Array(Math.max(0, daily.length - prev.length)).fill(null)
        .concat(prev.map((d) => d.salesRevenue));
      datasets.push({
        label: "Previous period",
        data: padded,
        borderColor: withAlpha(theme.palette[1], 0.55),
        borderWidth: 1.5,
        borderDash: [2, 3],
        tension: 0.35,
        pointRadius: 0,
        fill: false
      });
    }
  }

  card.createChart({
    type: "line",
    data: { labels, datasets },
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
          beginAtZero: true,
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        }
      }
    }
  }, {
    headers: ["Date", "Revenue", "7-day average"],
    rows: daily.map((d, i) => [d.key, d.salesRevenue, Math.round(average[i])])
  });

  const best = daily.reduce((acc, d) => (d.salesRevenue > (acc?.salesRevenue ?? -1) ? d : acc), null);
  card.setFooter([
    `${formatCompactCurrency(ctx.totals.salesRevenue)} in ${daily.length} days`,
    best ? `Best day ${formatCompactCurrency(best.salesRevenue)} · ${dayLabel(best.key)}` : ""
  ].filter(Boolean));
}
