// 3. Gantt / timeline renderer (hand-written, no plugin needed).
// One horizontal bar per record with a sticky label column,
// today line, expected-delivery markers and overdue dots.
import { addDays, daysBetween, escapeHtml, readableTextColor, startOfDay } from "./chart-utils.js";

function pxPerDayFor(totalDays) {
  if (totalDays <= 10) return 42;
  if (totalDays <= 31) return 26;
  if (totalDays <= 92) return 16;
  return 9;
}

function axisStep(totalDays) {
  if (totalDays <= 10) return 1;
  if (totalDays <= 31) return 3;
  if (totalDays <= 92) return 7;
  return 30;
}

function shortDate(date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export function ganttHtml({ items, start, end, labelHeader = "Record", dayWidth }) {
  const rangeStart = startOfDay(start);
  const rangeEnd = startOfDay(end);
  const totalDays = Math.max(1, daysBetween(rangeStart, rangeEnd) + 1);
  const pxPerDay = dayWidth || pxPerDayFor(totalDays);
  const trackWidth = Math.max(320, totalDays * pxPerDay + 2);
  const step = axisStep(totalDays);
  const today = startOfDay(new Date());
  const todayOffset = daysBetween(rangeStart, today);

  const axisLabels = [];
  for (let i = 0; i < totalDays; i += step) {
    const date = addDays(rangeStart, i);
    axisLabels.push(
      `<span class="gantt__axis-label" style="left:${i * pxPerDay + pxPerDay / 2}px">${shortDate(date)}</span>`
    );
  }

  const todayLine = todayOffset >= 0 && todayOffset < totalDays
    ? `<div class="gantt__today" style="left:calc(150px + ${todayOffset * pxPerDay + pxPerDay / 2}px)"></div>`
    : "";

  const rows = items.map((item) => {
    const itemStart = startOfDay(item.start);
    const itemEnd = startOfDay(item.end || new Date());
    const from = Math.max(0, daysBetween(rangeStart, itemStart));
    const to = Math.min(totalDays, daysBetween(rangeStart, itemEnd) + 1);
    const left = from * pxPerDay;
    const width = Math.max(10, (to - from) * pxPerDay);
    const title = escapeHtml(item.tooltip || `${item.label} · ${shortDate(itemStart)} → ${shortDate(itemEnd)}`);

    let expectedMarker = "";
    if (item.expected) {
      const expectedStart = startOfDay(item.expected);
      const offset = daysBetween(rangeStart, expectedStart);
      if (offset >= 0 && offset < totalDays) {
        expectedMarker = `<div class="gantt__expected${item.overdue ? " is-overdue" : ""}" style="left:${offset * pxPerDay + pxPerDay / 2}px" title="Expected: ${shortDate(expectedStart)}"></div>`;
      }
    }

    const overdueMarker = item.overdue
      ? `<div class="gantt__overdue" style="left:${Math.min(trackWidth - 6, Math.max(3, (to - 0.5) * pxPerDay))}px" title="Overdue"></div>`
      : "";

    return `
      <div class="gantt__row">
        <div class="gantt__label" title="${escapeHtml(item.label)}">
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(item.sublabel || "")}</span>
        </div>
        <div class="gantt__track" style="width:${trackWidth}px">
          <div class="gantt__bar" role="button" tabindex="0"
               style="left:${left}px;width:${width}px;background:${item.color};color:${readableTextColor(item.color)}"
               title="${title}"
               data-gantt-id="${escapeHtml(String(item.id))}">
            ${escapeHtml(item.barLabel || "")}
          </div>
          ${expectedMarker}
          ${overdueMarker}
        </div>
      </div>
    `;
  }).join("");

  return `
    <div class="gantt">
      <div class="gantt__scroll">
        <div class="gantt__inner" style="--day-w:${pxPerDay}px">
          <div class="gantt__head">
            <div class="gantt__label">${escapeHtml(labelHeader)}</div>
            <div class="gantt__axis" style="width:${trackWidth}px">${axisLabels.join("")}</div>
          </div>
          ${todayLine}
          ${rows}
        </div>
      </div>
    </div>
  `;
}

export function legendFor(statuses) {
  return `<div class="gantt__legend">${statuses
    .map((s) => `<span><i class="gantt__dot" style="background:${s.color}"></i>${escapeHtml(s.label)}</span>`)
    .join("")}</div>`;
}

/** Renders a Gantt into a chart card, incl. legend + CSV + tap highlight. */
export function buildGantt(card, ctx, config) {
  const { items, labelHeader, legend, csv, emptyMessage } = config;

  if (!items.length) {
    card.setEmpty(emptyMessage || "Nothing scheduled in this range");
    return;
  }

  const html = `
    ${legend ? legendFor(legend) : ""}
    ${ganttHtml({
      items,
      start: ctx.start,
      end: ctx.end,
      labelHeader
    })}
  `;

  card.setCustom(
    html,
    (root) => {
      root.querySelectorAll(".gantt__bar").forEach((bar) => {
        const toggle = () => {
          const wasActive = bar.classList.contains("is-active");
          root.querySelectorAll(".gantt__bar.is-active").forEach((b) => b.classList.remove("is-active"));
          if (!wasActive) bar.classList.add("is-active");
        };
        bar.addEventListener("click", toggle);
        bar.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggle();
          }
        });
      });
    },
    csv || {
      headers: ["Label", "Start", "End", "Status"],
      rows: items.map((item) => [
        item.label,
        item.start.toISOString().slice(0, 10),
        (item.end || new Date()).toISOString().slice(0, 10),
        item.status || ""
      ])
    }
  );

  card.setFooter([
    `${items.length} rows`,
    "Bars: duration · ▲ expected · ● overdue",
    `Range ${ctx.label}`
  ]);
}

export { startOfDay };
