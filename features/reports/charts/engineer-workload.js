// 4i. Engineer workload — stacked bars by status group.
import { baseChartOptions, cssVar, withAlpha } from "./chart-utils.js";

export const meta = {
  id: "engineer-workload",
  title: "Engineer workload",
  sub: "Open tickets per engineer",
  info: "Workload split by engineer and stage. Red flags: one engineer holding most 'In Repair' jobs, or many 'Waiting for Parts' tickets piling up.",
  group: "service",
  height: 290
};

const GROUPS = [
  { key: "open", label: "Open / intake", statuses: ["Received", "Diagnosing", "Estimate Sent", "Waiting for Customer Approval", "Approved"], token: "--info" },
  { key: "repair", label: "In repair", statuses: ["In Repair"], token: "--accent" },
  { key: "parts", label: "Waiting for parts", statuses: ["Waiting for Parts"], token: "--warning" },
  { key: "ready", label: "Ready", statuses: ["Ready"], token: "--success" },
  { key: "delivered", label: "Delivered", statuses: ["Delivered"], token: "--chart-neutral" }
];

export function render(card, ctx) {
  const tickets = ctx.records.tickets;
  if (!tickets.length) {
    card.setEmpty("No tickets in this range");
    return;
  }

  const engineers = [...new Set(tickets.map((t) => t.engineer || "Unassigned"))].sort();
  const theme = ctx.theme;

  const datasets = GROUPS.map((group) => ({
    label: group.label,
    data: engineers.map((engineer) =>
      tickets.filter((ticket) =>
        (ticket.engineer || "Unassigned") === engineer && group.statuses.includes(ticket.status)
      ).length
    ),
    backgroundColor: withAlpha(theme.palette[0], 0.9),
    stack: "workload",
    borderRadius: 3,
    barPercentage: 0.7,
    categoryPercentage: 0.7
  }));

  // Recolour each group using its own token (keeps semantic meaning).
  datasets.forEach((dataset, index) => {
    const token = GROUPS[index].token;
    const color = cssVar(token, theme.palette[0]);
    dataset.backgroundColor = withAlpha(color, 0.88);
    dataset.hoverBackgroundColor = color;
  });

  card.createChart({
    type: "bar",
    data: { labels: engineers, datasets },
    options: {
      ...baseChartOptions(theme),
      interaction: { mode: "index", intersect: false },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: {
          display: true,
          position: "top",
          align: "end",
          labels: { color: theme.text, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 9, font: { size: 9.5 } }
        },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: { label: (context) => `${context.dataset.label}: ${context.parsed.y} tickets` }
        }
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: theme.text, font: { size: 10 } }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: { color: theme.grid },
          ticks: { color: theme.text, precision: 0, maxTicksLimit: 5, font: { size: 9.5 } }
        }
      }
    }
  }, {
    headers: ["Engineer", ...GROUPS.map((group) => group.label)],
    rows: engineers.map((engineer, i) => [
      engineer,
      ...datasets.map((dataset) => dataset.data[i])
    ])
  });

  const busiest = engineers.reduce((acc, engineer) => {
    const total = tickets.filter((t) => (t.engineer || "Unassigned") === engineer).length;
    return total > (acc?.total ?? 0) ? { engineer, total } : acc;
  }, null);

  card.setFooter([
    `${engineers.length} engineers`,
    busiest ? `Busiest: ${busiest.engineer} (${busiest.total})` : ""
  ].filter(Boolean));
}
