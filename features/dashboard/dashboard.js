// ============================================================
// Shop Dashboard — today at a glance + 30-day analytics.
// Reuses the analytics chart modules so reports and dashboard
// can never drift apart.
// ============================================================
import { store } from "../../core/state.js";
import { formatCurrency } from "../../core/utils.js";
import { checkPermission } from "../../core/permissions.js";
import { buildKpiRow } from "../reports/charts/kpi-row.js";
import { createChartCard, destroyAllCharts } from "../reports/charts/chart-card.js";
import { getReportContext } from "../reports/charts/report-context.js";
import { CHART_BY_ID } from "../reports/charts/catalog.js";
import { escapeHtml, startOfDay } from "../reports/charts/chart-utils.js";

const DASHBOARD_CHARTS = [
  "sales-trend",
  "daily-pnl",
  "service-status",
  "payment-modes",
  "turnaround"
];

const KPI_FOR_ROLE = {
  owner: null,
  manager: ["revenue", "sales", "services", "turnaround", "receivables"],
  staff: ["revenue", "sales", "services"],
  engineer: ["services", "turnaround"]
};

let activeModule = null;

document.addEventListener("shopdesk:theme-changed", () => activeModule?.rebuild());
document.addEventListener("shopdesk:data-changed", () => activeModule?.rebuild());

function todayLabel() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long"
  });
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function todayStats(ctx) {
  const todayKey = startOfDay(new Date()).toISOString().slice(0, 10);
  const today = ctx.dailyStats.find((d) => d.key === todayKey);
  const openTickets = ctx.all.tickets.filter((t) =>
    t.status !== "Delivered" &&
    t.status !== "Cancelled" &&
    t.status !== "Rejected/Returned Unrepaired"
  );
  const ready = ctx.all.tickets.filter((t) => t.status === "Ready").length;
  const dues = ctx.all.sales
    .filter((s) => s.status !== "Void" && Number(s.balance) > 0)
    .reduce((acc, s) => acc + (Number(s.balance) || 0), 0);

  return [
    {
      label: "Today's sales",
      value: formatCurrency(today?.salesRevenue || 0),
      sub: `${today?.salesCount || 0} invoices`,
      href: "#/sales",
      tone: "accent",
      roles: ["owner", "manager", "staff"]
    },
    {
      label: "Open services",
      value: String(openTickets.length),
      sub: `${ready} ready for pickup`,
      href: "#/service",
      tone: "warning"
    },
    {
      label: "Today's P&L",
      value: formatCurrency(today?.profit || 0),
      sub: ctx.metrics.demo ? "Demo data on" : "After cost & expenses",
      href: "#/reports",
      tone: (today?.profit || 0) >= 0 ? "success" : "danger",
      roles: ["owner"]
    },
    {
      label: "Outstanding dues",
      value: formatCurrency(dues),
      sub: "Across all invoices",
      href: "#/customers",
      tone: "danger",
      roles: ["owner", "manager"]
    }
  ];
}

function attentionItems(ctx, role) {
  const today = startOfDay(new Date());
  const items = [];

  ctx.all.tickets
    .filter((t) => t.status !== "Delivered" && t.expectedDate && startOfDay(t.expectedDate) < today)
    .slice(0, 3)
    .forEach((t) => {
      const days = Math.round((today - startOfDay(t.expectedDate)) / 86400000);
      items.push({
        href: "#/service",
        title: `${t.serviceNo} · ${t.customerName}`,
        meta: `${t.model} — ${days}d overdue`,
        tone: "danger"
      });
    });

  if (role !== "engineer") {
    ctx.all.parcels
      .filter((p) => !p.deliveredAt && p.expectedDate && startOfDay(p.expectedDate) < today)
      .slice(0, 2)
      .forEach((p) => {
        const days = Math.round((today - startOfDay(p.expectedDate)) / 86400000);
        items.push({
          href: "#/parcels",
          title: `${p.lrNo} · ${p.partner}`,
          meta: `${p.city} — ${days}d late`,
          tone: "warning"
        });
      });

    ctx.all.orders
      .filter((o) => o.status !== "Delivered" && o.status !== "Cancelled" && o.expectedDate)
      .slice(0, 2)
      .forEach((o) => {
        items.push({
          href: "#/pending-orders",
          title: `${o.customerName} · ${o.items}`,
          meta: `Expected ${new Date(`${o.expectedDate}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`,
          tone: "accent"
        });
      });
  }

  return items;
}

export function renderDashboardView(containerEl) {
  destroyAllCharts();

  const { role } = store.getState();
  const isOwner = role === "owner";
  const cards = [];
  const email = store.getState().user?.email || "";
  const nameBase = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  const displayName = nameBase
    ? nameBase.charAt(0).toUpperCase() + nameBase.slice(1)
    : "Owner";

  const actions = [
    { href: "#/service", icon: "wrench", label: "New service", module: "service", tone: "service" },
    { href: "#/sales", icon: "shopping-cart", label: "New sale", module: "sales", tone: "sales" },
    { href: "#/inventory", icon: "package", label: "Stock add", module: "inventory", tone: "stock" },
    { href: "#/parcels", icon: "truck", label: "Parcels", module: "parcels", tone: "parcel" },
    { href: "#/pending-orders", icon: "clock", label: "Orders", module: "pending-orders", tone: "order" },
    { href: "#/customers", icon: "users", label: "Customers", module: "customers", tone: "customer" },
    { href: "#/reports", icon: "bar-chart-3", label: "Reports", module: "reports", tone: "report" },
    { href: "#/settings", icon: "settings", label: "Settings", module: "settings", tone: "settings" },
    { href: "#/engineer", icon: "clipboard-list", label: "My queue", module: "engineer", tone: "service", roles: ["engineer"] }
  ]
    .filter((action) => checkPermission(role, action.module))
    .filter((action) => !action.roles || action.roles.includes(role));

  containerEl.innerHTML = `
    <div class="dash-hero">
      <div>
        <p class="dash-hero__eyebrow">${todayLabel()}</p>
        <h2>${greeting()}, ${escapeHtml(displayName)}</h2>
        <p class="dash-hero__sub">Here is how the shop is doing right now.</p>
      </div>
      <div class="dash-hero__meta" data-slot="meta"></div>
    </div>

    <section class="card action-dock" aria-label="Quick actions">
      <div class="action-dock__head">
        <h3>Quick actions</h3>
        <a class="action-dock__more" href="#/history">
          Search <i data-lucide="chevron-right"></i>
        </a>
      </div>
      <div class="action-grid">
        ${actions.map((action) => `
          <a href="${action.href}" class="action-tile" data-tone="${action.tone}">
            <span class="action-tile__icon"><i data-lucide="${action.icon}"></i></span>
            <span class="action-tile__label">${action.label}</span>
          </a>`).join("")}
      </div>
    </section>

    <div class="quick-stats" data-slot="today"></div>
    <div data-slot="kpi"></div>

    <div class="chart-section">
      <h3 class="chart-section__title">Last 30 days</h3>
      <div class="chart-grid" data-slot="charts"></div>
    </div>

    <section class="card dash-attention" data-slot="attention"></section>
  `;

  const metaSlot = containerEl.querySelector('[data-slot="meta"]');
  const todaySlot = containerEl.querySelector('[data-slot="today"]');
  const kpiSlot = containerEl.querySelector('[data-slot="kpi"]');
  const chartsSlot = containerEl.querySelector('[data-slot="charts"]');
  const attentionSlot = containerEl.querySelector('[data-slot="attention"]');

  // Unique marker: removed on navigation, so stale rebuilds are ignored.
  const marker = document.createElement("span");
  marker.hidden = true;
  marker.dataset.viewMarker = "dashboard";
  containerEl.appendChild(marker);

  function destroyCards() {
    cards.forEach((card) => card.destroy());
    cards.length = 0;
  }

  function refresh() {
    const ctx = getReportContext({ rangeKey: "30d" });

    metaSlot.innerHTML = `
      ${ctx.demo ? '<span class="badge badge-warning">Demo data on</span>' : '<span class="badge badge-success">Live records</span>'}
      ${isOwner ? "" : '<span class="badge">Cost &amp; profit hidden</span>'}
    `;

    todaySlot.innerHTML = todayStats(ctx)
      .filter((stat) => !stat.roles || stat.roles.includes(role))
      .map((stat) => `
        <a class="quick-stat" href="${stat.href}" data-tone="${stat.tone}">
          <span class="quick-stat__label">${escapeHtml(stat.label)}</span>
          <strong class="quick-stat__value">${escapeHtml(stat.value)}</strong>
          <span class="quick-stat__sub">${escapeHtml(stat.sub)}</span>
        </a>
      `).join("");

    kpiSlot.innerHTML = "";
    kpiSlot.appendChild(buildKpiRow(ctx, { only: KPI_FOR_ROLE[role] ?? null }));

    destroyCards();
    chartsSlot.innerHTML = "";
    const candidateIds = role === "engineer"
      ? ["service-status", "turnaround"]
      : DASHBOARD_CHARTS;
    const ids = candidateIds.filter((id) => isOwner || !CHART_BY_ID[id]?.chart.meta.ownerOnly);

    ids.forEach((id) => {
      const entry = CHART_BY_ID[id];
      if (!entry) return;
      const card = createChartCard(entry.chart.meta);
      cards.push(card);
      chartsSlot.appendChild(card.el);
      try {
        entry.chart.render(card, ctx);
      } catch (err) {
        console.error(`Dashboard chart "${id}" failed:`, err);
        card.setEmpty("This chart could not be drawn", err.message);
      }
    });

    const attention = attentionItems(ctx, role);
    attentionSlot.innerHTML = `
      <div class="dash-attention__head">
        <h3>Needs attention</h3>
        <span class="badge ${attention.length ? "badge-danger" : "badge-success"}">${attention.length ? `${attention.length} items` : "All clear"}</span>
      </div>
      ${attention.length
        ? `<ul class="attention-list">${attention.map((item) => `
            <li>
              <a href="${item.href}">
                <span class="attention-list__dot" data-tone="${item.tone}"></span>
                <span class="attention-list__body">
                  <strong>${escapeHtml(item.title)}</strong>
                  <small>${escapeHtml(item.meta)}</small>
                </span>
              </a>
            </li>`).join("")}</ul>`
        : '<p class="page-subtitle">No overdue services, late parcels or waiting orders. 🎉</p>'}
    `;

    if (window.lucide) lucide.createIcons();
  }

  activeModule = {
    container: containerEl,
    rebuild: () => {
      if (!marker.isConnected) {
        activeModule = null;
        return;
      }
      refresh();
    }
  };

  refresh();
}
