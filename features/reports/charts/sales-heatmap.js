// 4k. Sales heatmap — weekday × hour (hand-written grid, no plugin).
import { cssVar, escapeHtml } from "./chart-utils.js";

export const meta = {
  id: "sales-heatmap",
  title: "Sales heatmap",
  sub: "Busiest weekday & hour",
  info: "Invoice count per weekday and hour (8:00–21:00). Darker cells are busier. Use it to plan staffing, deliveries and when to run offers.",
  group: "sales",
  height: 280
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8);

export function render(card, ctx) {
  const sales = ctx.records.sales.filter((sale) => sale.status !== "Void");
  if (!sales.length) {
    card.setEmpty("No sales to map in this range");
    return;
  }

  const grid = WEEKDAYS.map(() => HOURS.map(() => ({ count: 0, revenue: 0 })));

  sales.forEach((sale) => {
    const date = new Date(sale.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const weekday = (date.getDay() + 6) % 7; // Monday = 0
    const hour = date.getHours();
    const index = HOURS.indexOf(Math.min(HOURS[HOURS.length - 1], Math.max(HOURS[0], hour)));
    if (index === -1) return;
    grid[weekday][index].count += 1;
    grid[weekday][index].revenue += Number(sale.total) || 0;
  });

  const max = Math.max(1, ...grid.flat().map((cell) => cell.count));
  const accentRgb = cssVar("--accent-rgb", "142, 47, 63");

  const headerCells = [`<div class="heatmap__row-label"></div>`]
    .concat(HOURS.map((hour) => `<div class="heatmap__col-label">${hour}</div>`))
    .join("");

  const rows = grid.map((row, w) => {
    const cells = row.map((cell, h) => {
      const intensity = cell.count ? 0.12 + (cell.count / max) * 0.78 : 0;
      const background = cell.count
        ? `rgba(${accentRgb}, ${intensity.toFixed(2)})`
        : "rgba(var(--accent-rgb), 0.06)";
      return `<div class="heatmap__cell" role="button" tabindex="0"
                   style="background:${background}"
                   data-day="${WEEKDAYS[w]}" data-hour="${HOURS[h]}" data-count="${cell.count}" data-revenue="${cell.revenue}"
                   title="${WEEKDAYS[w]} ${HOURS[h]}:00 · ${cell.count} invoices"></div>`;
    }).join("");

    return `<div class="heatmap__row-label">${WEEKDAYS[w]}</div>${cells}`;
  }).join("");

  const html = `
    <div class="heatmap-wrap">
      <div class="heatmap">${headerCells}${rows}</div>
    </div>
    <div class="heatmap__legend">
      <span>Low</span>
      ${[0.12, 0.3, 0.5, 0.7, 0.9].map((a) => `<i style="background:rgba(${accentRgb}, ${a})"></i>`).join("")}
      <span>High</span>
      <span class="range-bar__label" data-heat-status style="margin-left:auto"></span>
    </div>
  `;

  const csv = {
    headers: ["Weekday", "Hour", "Invoices", "Revenue"],
    rows: grid.flatMap((row, w) =>
      row.map((cell, h) => [WEEKDAYS[w], HOURS[h], cell.count, cell.revenue])
    )
  };

  card.setCustom(html, (root) => {
    const status = root.querySelector("[data-heat-status]");
    root.querySelectorAll(".heatmap__cell").forEach((cell) => {
      const show = () => {
        root.querySelectorAll(".heatmap__cell.is-active").forEach((c) => c.classList.remove("is-active"));
        cell.classList.add("is-active");
        if (status) {
          status.textContent = `${cell.dataset.day} ${cell.dataset.hour}:00 · ${cell.dataset.count} invoices`;
        }
      };
      cell.addEventListener("click", show);
      cell.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          show();
        }
      });
    });
  }, csv);

  let busiest = { day: "—", hour: "—", count: 0 };
  grid.forEach((row, w) => row.forEach((cell, h) => {
    if (cell.count > busiest.count) busiest = { day: WEEKDAYS[w], hour: HOURS[h], count: cell.count };
  }));

  card.setFooter([
    busiest.count ? `Busiest: ${busiest.day} ${busiest.hour}:00 (${busiest.count})` : "No activity",
    `${sales.length} invoices mapped`
  ]);
}
