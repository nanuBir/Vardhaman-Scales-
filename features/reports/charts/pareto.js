// 2. Pareto chart — descending bars + cumulative % line with 80% marker.
import {
  baseChartOptions,
  formatCompactCurrency,
  formatCompactNumber,
  withAlpha
} from "./chart-utils.js";
import { horizontalLinePlugin } from "./reference-lines.js";

export function paretoItems(rows, topN = 8) {
  const sorted = rows
    .filter((row) => Number(row.value) > 0)
    .sort((a, b) => b.value - a.value);

  if (sorted.length <= topN) return sorted;

  const head = sorted.slice(0, topN);
  const rest = sorted.slice(topN);
  const restValue = rest.reduce((acc, row) => acc + row.value, 0);
  if (restValue > 0) head.push({ label: `Others (${rest.length})`, value: restValue });
  return head;
}

export function renderPareto(card, ctx, options) {
  const {
    id,
    valueLabel = "Value",
    format = "currency",
    rows,
    topN = 8,
    emptyMessage = "Nothing to rank in this range"
  } = options;

  const items = paretoItems(rows || [], topN);
  if (!items.length) {
    card.setEmpty(emptyMessage);
    return;
  }

  const theme = ctx.theme;
  const formatter = format === "number" ? formatCompactNumber : formatCompactCurrency;
  const total = items.reduce((acc, row) => acc + row.value, 0);
  let running = 0;
  const cumulative = items.map((row) => {
    running += row.value;
    return total ? (running / total) * 100 : 0;
  });

  const crossingIndex = cumulative.findIndex((pct) => pct >= 80);

  const base = baseChartOptions(theme);
  const chart = card.createChart({
    type: "bar",
    data: {
      labels: items.map((row) => row.label),
      datasets: [
        {
          type: "bar",
          label: valueLabel,
          data: items.map((row) => row.value),
          backgroundColor: withAlpha(theme.palette[0], 0.82),
          hoverBackgroundColor: theme.palette[0],
          borderRadius: 5,
          borderSkipped: false,
          barPercentage: 0.72,
          yAxisID: "y",
          order: 2
        },
        {
          type: "line",
          label: "Cumulative %",
          data: cumulative,
          borderColor: theme.palette[1],
          backgroundColor: withAlpha(theme.palette[1], 0.12),
          borderWidth: 2,
          tension: 0.3,
          pointRadius: 2.5,
          pointHoverRadius: 5,
          pointBackgroundColor: theme.palette[1],
          fill: false,
          yAxisID: "y1",
          order: 1
        }
      ]
    },
    options: {
      ...base,
      interaction: { mode: "index", intersect: false },
      plugins: {
        ...base.plugins,
        legend: {
          display: true,
          position: "top",
          align: "end",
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
          ...base.plugins.tooltip,
          callbacks: {
            label: (context) => {
              if (context.dataset.yAxisID === "y1") {
                return `Cumulative: ${context.parsed.y.toFixed(1)}%`;
              }
              return `${valueLabel}: ${formatter(context.parsed.y)}`;
            },
            afterBody: (contextItems) => {
              const index = contextItems[0]?.dataIndex ?? 0;
              return [`Share: ${((items[index].value / total) * 100).toFixed(1)}% of total`];
            }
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
            font: { size: 9 },
            callback(value) {
              const label = this.getLabelForValue(value);
              return label.length > 14 ? `${label.slice(0, 13)}…` : label;
            }
          }
        },
        y: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatter(v), maxTicksLimit: 6, font: { size: 9 } }
        },
        y1: {
          position: "right",
          min: 0,
          max: 100,
          grid: { display: false },
          ticks: {
            color: withAlpha(theme.palette[1], 0.95),
            callback: (v) => `${v}%`,
            maxTicksLimit: 5,
            font: { size: 9 }
          }
        }
      }
    },
    plugins: [
      horizontalLinePlugin({
        axis: "y1",
        value: 80,
        color: theme.palette[2],
        dash: [5, 4],
        label: "80%"
      })
    ]
  }, {
    headers: ["Rank", "Item", valueLabel, "Cumulative %"],
    rows: items.map((row, i) => [i + 1, row.label, row.value, cumulative[i].toFixed(1)])
  });

  // "Highlight the few that matter" summary under the chart.
  const count80 = crossingIndex === -1 ? items.length : crossingIndex + 1;
  const share80 = items.slice(0, count80).reduce((acc, row) => acc + row.value, 0);
  card.setFooter([
    `${count80} of ${items.length} items drive 80%`,
    `${formatter(share80)} of ${formatter(total)}`,
    `Range ${ctx.label}`
  ]);

  return chart;
}
