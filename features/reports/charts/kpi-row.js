// KPI row with animated count-up, change arrows and sparklines.
import { formatCurrency } from "../../../core/utils.js";
import { cssVar } from "./chart-utils.js";
import { sparklineSvg } from "./sparkline.js";

function formatKpiValue(kpi, value) {
  if (kpi.format === "currency") return formatCurrency(value);
  if (kpi.format === "days") return `${value.toFixed(1)}d`;
  if (kpi.format === "percent") return `${value.toFixed(1)}%`;
  return String(Math.round(value));
}

function animateNumber(el, target, formatter, duration = 650) {
  const start = performance.now();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    el.textContent = formatter(target);
    return;
  }

  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = formatter(target * eased);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function buildKpiRow(ctx, options = {}) {
  const allowed = options.only || null;
  const items = ctx.kpi.filter((kpi) => !allowed || allowed.includes(kpi.key));

  const row = document.createElement("div");
  row.className = "kpi-row";
  row.innerHTML = items.map((kpi) => {
    const hasChange = kpi.change !== null && Number.isFinite(kpi.change);
    const isGood = hasChange
      ? (kpi.invert ? kpi.change <= 0 : kpi.change >= 0)
      : true;
    const direction = !hasChange || Math.abs(kpi.change) < 0.05 ? "flat" : isGood ? "up" : "down";
    const arrow = direction === "flat" ? "→" : kpi.change > 0 ? "▲" : "▼";
    const changeText = hasChange ? `${arrow} ${Math.abs(kpi.change).toFixed(1)}%` : "—";
    const sparkColor = kpi.key === "profit"
      ? (kpi.value >= 0 ? cssVar("--chart-profit", "#2E7D32") : cssVar("--chart-loss", "#D13434"))
      : cssVar("--accent", "#8E2F3F");

    return `
      <article class="kpi-card" data-kpi="${kpi.key}" title="${kpi.hint || kpi.label}">
        <div class="kpi-card__top">
          <span class="kpi-card__label">${kpi.label}</span>
        </div>
        <div class="kpi-card__value" data-value>${formatKpiValue(kpi, 0)}</div>
        <div class="kpi-card__bottom">
          <span class="kpi-card__change ${direction}">${changeText}${hasChange ? "<small>&nbsp;vs prev</small>" : ""}</span>
          <span class="kpi-card__spark">${sparklineSvg(kpi.spark, { color: sparkColor })}</span>
        </div>
      </article>
    `;
  }).join("");

  // Count-up once the row is in the document.
  requestAnimationFrame(() => {
    row.querySelectorAll("[data-kpi]").forEach((cardEl) => {
      const kpi = items.find((item) => item.key === cardEl.dataset.kpi);
      const valueEl = cardEl.querySelector("[data-value]");
      if (!kpi || !valueEl) return;
      animateNumber(valueEl, kpi.value, (value) => formatKpiValue(kpi, value));
    });
  });

  return row;
}
