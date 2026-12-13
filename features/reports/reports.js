// ============================================================
// Reports & Analytics — one screen, real charts.
// Sticky range selector + KPI row + responsive chart grid.
// Every chart lives in ./charts/ (one module per chart) and
// receives the shared context from ./charts/report-context.js.
// ============================================================
import { store } from "../../core/state.js";
import { buildRangeBar } from "./charts/range-bar.js";
import { buildKpiRow } from "./charts/kpi-row.js";
import { createChartCard, destroyAllCharts } from "./charts/chart-card.js";
import { getReportContext, resolveRange } from "./charts/report-context.js";
import { chartsForRole } from "./charts/catalog.js";
import { escapeHtml } from "./charts/chart-utils.js";

const KPI_FOR_ROLE = {
  owner: null, // all
  manager: ["revenue", "sales", "services", "turnaround", "receivables"],
  staff: ["revenue", "sales", "services"],
  engineer: ["services", "turnaround"]
};

// Remember the chosen range across navigation.
const rangeState = {
  rangeKey: "30d",
  customStart: null,
  customEnd: null,
  compare: false
};

let activeView = null;

/* Rebuild open analytics when theme flips or demo data is loaded/removed. */
document.addEventListener("shopdesk:theme-changed", () => activeView?.rebuild());
document.addEventListener("shopdesk:data-changed", () => activeView?.rebuild());

export function renderReportsView(containerEl) {
  destroyAllCharts();

  const { role } = store.getState();
  const isOwner = role === "owner";
  const preset = resolveRange(rangeState);
  if (!rangeState.customStart) {
    rangeState.customStart = preset.start;
    rangeState.customEnd = preset.end;
  }
  const rangeStateLive = {
    ...rangeState,
    start: preset.start,
    end: preset.end
  };

  containerEl.innerHTML = `
    <div class="report-hero">
      <div>
        <h2>Reports &amp; Analytics</h2>
        <p>Trading P&amp;L, Pareto rankings, timelines and sales patterns — all in the burgundy palette.</p>
      </div>
      <div class="report-hero__meta" data-report-meta></div>
    </div>

    <div data-slot="range"></div>
    <div data-slot="kpi"></div>
    <div data-slot="body"></div>
  `;

  const rangeSlot = containerEl.querySelector('[data-slot="range"]');
  const kpiSlot = containerEl.querySelector('[data-slot="kpi"]');
  const bodySlot = containerEl.querySelector('[data-slot="body"]');
  const metaSlot = containerEl.querySelector("[data-report-meta]");

  let cards = [];
  let currentContext = null;
  let rebuiltOnce = false;

  // Unique marker: removed by the router on navigation, so async
  // rebuilds (theme/data events) can never repaint a stale view.
  const marker = document.createElement("span");
  marker.hidden = true;
  marker.dataset.viewMarker = "reports";
  containerEl.appendChild(marker);

  const rangeBar = buildRangeBar({
    state: rangeStateLive,
    onChange: (next) => {
      rangeState.rangeKey = next.rangeKey;
      rangeState.customStart = next.customStart;
      rangeState.customEnd = next.customEnd;
      rangeState.compare = next.compare;

      // Let the chips paint their active state before the heavy re-render.
      requestAnimationFrame(() => refresh());
    }
  });
  rangeSlot.appendChild(rangeBar.el);

  function destroyCards() {
    cards.forEach((card) => card.destroy());
    cards = [];
  }

  function metaHtml(ctx) {
    const parts = [];
    if (ctx.demo) {
      parts.push('<span class="badge badge-warning" title="Reports include generated demo records">Demo data on</span>');
    } else {
      parts.push('<span class="badge badge-success">Live records</span>');
    }
    if (!isOwner) {
      parts.push('<span class="badge">Cost &amp; profit hidden</span>');
    }
    parts.push(`<span class="range-bar__label">${ctx.label} · ${ctx.days} days</span>`);
    return parts.join(" ");
  }

  function renderKpis(ctx) {
    kpiSlot.innerHTML = "";
    const allowed = KPI_FOR_ROLE[role] ?? null;
    kpiSlot.appendChild(buildKpiRow(ctx, { only: allowed }));
  }

  function chartSections(ctx) {
    return chartsForRole(role);
  }

  function renderCharts(ctx) {
    destroyCards();
    bodySlot.innerHTML = "";

    // First-run hint when there is nothing to chart yet.
    if (!ctx.demo && !ctx.records.sales.length && !ctx.records.tickets.length && !ctx.records.parcels.length) {
      const note = document.createElement("div");
      note.className = "report-note";
      note.innerHTML = isOwner
        ? '<span>No records in this range yet. Open <a href="#/settings"><strong>Settings → Demo data</strong></a> to load 60 days of realistic shop activity and see every chart working.</span>'
        : "<span>No records in this range yet. Ask the owner to load demo data or widen the date range.</span>";
      bodySlot.appendChild(note);
    }

    const sections = chartSections(ctx);

    sections.forEach((section) => {
      const wrapper = document.createElement("section");
      wrapper.className = "chart-section";

      const title = document.createElement("h3");
      title.className = "chart-section__title";
      title.textContent = section.title;
      wrapper.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "chart-grid";

      section.charts.forEach((mod) => {
        const card = createChartCard(mod.meta);
        cards.push(card);
        grid.appendChild(card.el);

        try {
          mod.render(card, ctx);
        } catch (err) {
          console.error(`Chart "${mod.meta.id}" failed:`, err);
          card.setEmpty("This chart could not be drawn", err.message);
        }
      });

      wrapper.appendChild(grid);
      bodySlot.appendChild(wrapper);
    });
  }

  function refresh() {
    const ctx = getReportContext({
      rangeKey: rangeState.rangeKey,
      customStart: rangeState.customStart,
      customEnd: rangeState.customEnd,
      compare: rangeState.compare
    });
    currentContext = ctx;

    rangeBar.updateLabel(ctx.start, ctx.end);
    metaSlot.innerHTML = metaHtml(ctx);
    renderKpis(ctx);
    renderCharts(ctx);

    if (rebuiltOnce) {
      // Charts are replaced under the same scroll position; nudge screen readers.
      bodySlot.setAttribute("aria-live", "polite");
    }
    rebuiltOnce = true;
  }

  activeView = {
    container: containerEl,
    ctx: () => currentContext,
    rebuild: () => {
      if (!marker.isConnected) {
        activeView = null;
        return;
      }
      refresh();
    }
  };

  refresh();

  // Keep the analytics fresh if data changes while the page is open.
  if (window.lucide) lucide.createIcons();
}
