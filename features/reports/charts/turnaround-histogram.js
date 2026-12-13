// 4h. Service turnaround time histogram.
import { baseChartOptions, withAlpha } from "./chart-utils.js";

export const meta = {
  id: "turnaround",
  title: "Turnaround time",
  sub: "Delivered tickets by days taken",
  info: "How long repairs actually take from 'Received' to 'Delivered'. A long right tail means jobs are stalling — compare with the engineer workload chart to see where.",
  group: "service",
  height: 280
};

const BUCKETS = [
  { label: "0–1 day", min: 0, max: 1 },
  { label: "1–2 days", min: 1, max: 2 },
  { label: "2–3 days", min: 2, max: 3 },
  { label: "3–5 days", min: 3, max: 5 },
  { label: "5–7 days", min: 5, max: 7 },
  { label: "7+ days", min: 7, max: Infinity }
];

export function render(card, ctx) {
  const delivered = ctx.records.tickets.filter((t) =>
    t.status === "Delivered" && (t.deliveredAt || t.updatedAt) && t.createdAt
  );

  if (!delivered.length) {
    card.setEmpty("No delivered tickets in this range", "Turnaround needs at least one delivered repair.");
    return;
  }

  const durations = delivered.map((ticket) =>
    Math.max(0, (new Date(ticket.deliveredAt || ticket.updatedAt) - new Date(ticket.createdAt)) / 86400000)
  );

  const counts = BUCKETS.map((bucket) =>
    durations.filter((days) => days >= bucket.min && days < bucket.max).length
  );

  const sorted = durations.slice().sort((a, b) => a - b);
  const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
  const median = sorted[Math.floor(sorted.length / 2)];
  const p90 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
  const theme = ctx.theme;

  card.createChart({
    type: "bar",
    data: {
      labels: BUCKETS.map((bucket) => bucket.label),
      datasets: [{
        label: "Tickets",
        data: counts,
        backgroundColor: withAlpha(theme.palette[0], 0.78),
        hoverBackgroundColor: theme.palette[0],
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.72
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
              const count = context.parsed.y;
              const pct = delivered.length ? (count / delivered.length) * 100 : 0;
              return `${count} tickets (${pct.toFixed(0)}%)`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.text, font: { size: 9.5 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: theme.grid },
          ticks: { color: theme.text, precision: 0, maxTicksLimit: 5, font: { size: 9.5 } }
        }
      }
    }
  }, {
    headers: ["Bucket", "Tickets"],
    rows: BUCKETS.map((bucket, i) => [bucket.label, counts[i]])
  });

  card.setFooter([
    `Avg ${avg.toFixed(1)} days`,
    `Median ${median.toFixed(1)} days`,
    `90th pct ${p90.toFixed(1)} days`
  ]);
}
