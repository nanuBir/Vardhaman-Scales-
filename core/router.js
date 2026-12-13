// Hash-based router
import { store } from "./state.js";
import { checkPermission } from "./permissions.js";
import { renderAuthView } from "../features/auth/auth.js";
import { renderEmployeesView } from "../features/employees/employees.js";
import { renderServiceView } from "../features/service/service.js";
import { renderPublicTrackingView } from "../features/tracking-public/tracking.js";
import { renderEngineerDashboard } from "../features/engineer/engineer.js";
import { renderInventoryView } from "../features/inventory/inventory.js";
import { renderSalesView } from "../features/sales/sales.js";
import { renderCustomersView } from "../features/customers/customers.js";
import { renderSuppliersView } from "../features/suppliers/suppliers.js";
import { renderPaymentsView } from "../features/payments/payments.js";
import { renderParcelsView } from "../features/parcels/parcels.js";
import { renderReturnsView } from "../features/returns/returns.js";
import { renderPendingOrdersView } from "../features/pending-orders/pending-orders.js";
import { renderHistoryView } from "../features/history/history.js";
import { renderReportsView } from "../features/reports/reports.js";
import { renderSettingsView } from "../features/settings/settings.js";
import { renderAuditView } from "../features/audit/audit.js";
import { renderNotificationsView } from "../features/notifications/notifications.js";
import { renderTrashView } from "../features/trash/trash.js";

const routes = {
  "#/": "dashboard",
  "#/service": "service",
  "#/inventory": "inventory",
  "#/sales": "sales",
  "#/parcels": "parcels",
  "#/returns": "returns",
  "#/pending-orders": "pending-orders",
  "#/customers": "customers",
  "#/suppliers": "suppliers",
  "#/payments": "payments",
  "#/history": "history",
  "#/reports": "reports",
  "#/employees": "employees",
  "#/settings": "settings",
  "#/audit": "audit",
  "#/notifications": "notifications",
  "#/trash": "trash",
  "#/engineer": "engineer",
  "#/auth": "auth"
};

export function initRouter(containerEl) {
  window.addEventListener("hashchange", () => handleRoute(containerEl));
  handleRoute(containerEl);
}

function handleRoute(containerEl) {
  const hash = window.location.hash || "#/";
  
  // Public tracking check
  if (hash.startsWith("#/t/")) {
    const token = hash.replace("#/t/", "");
    renderPublicTrackingView(containerEl, token);
    return;
  }
  
  // Auth check
  const state = store.getState();
  if (!state.user && hash !== "#/auth") {
    sessionStorage.setItem("redirectAfterLogin", hash);
    window.location.hash = "#/auth";
    return;
  }
  if (state.user && hash === "#/auth") {
    const redirect = sessionStorage.getItem("redirectAfterLogin") || (state.role === "engineer" ? "#/engineer" : "#/");
    sessionStorage.removeItem("redirectAfterLogin");
    window.location.hash = redirect;
    return;
  }

  // Engineer default redirect
  if (state.user && state.role === "engineer" && (hash === "#/" || hash === "")) {
    window.location.hash = "#/engineer";
    return;
  }

  const routeName = routes[hash] || "dashboard";
  
  if (routeName === "auth") {
    renderAuthView(containerEl);
    return;
  }

  // Role permission check
  if (!checkPermission(state.role, routeName)) {
    containerEl.innerHTML = `<div class="card" style="margin:40px; text-align:center;"><h2>Access Denied</h2><p>Your role (${state.role}) does not have permission to view this module.</p></div>`;
    return;
  }
  
  try {
    renderRouteView(routeName, containerEl);
  } catch (err) {
    console.error(`Render error in route [${routeName}]:`, err);
    containerEl.innerHTML = `
      <div class="card" style="margin: 40px; padding: 24px; text-align: center; border: 1px solid var(--danger);">
        <h3 style="color: var(--danger); margin-bottom: 8px;">Failed to load module: ${routeName}</h3>
        <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 16px;">${err.message}</p>
        <button class="btn btn-primary" onclick="window.location.hash='#/'">Return to Dashboard</button>
      </div>
    `;
  }
  setActiveNav(hash);
}

function renderRouteView(routeName, containerEl) {
  if (routeName === "dashboard") {
    containerEl.innerHTML = `
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 22px; font-weight: 600;">Shop Dashboard</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Welcome back! Here is today's overview and quick actions.</p>
      </div>
      
      <!-- Stats Row -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 24px;">
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 24px; font-weight: 700; color: var(--accent-ink);">₹3,800</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Today's Sales</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 24px; font-weight: 700; color: var(--warning);">2</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Open Services</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 24px; font-weight: 700; color: var(--success);">1</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Ready for Pickup</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 24px; font-weight: 700; color: var(--danger);">₹500</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Total Dues</div>
        </div>
      </div>

      <!-- Quick Action Tiles (Swipe-style) -->
      <div class="card" style="padding: 20px;">
        <h3 style="font-size: 16px; margin-bottom: 16px;">Quick Actions</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 12px;">
          <a href="#/service" class="btn" style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; text-decoration: none; color: var(--text);">
            <i data-lucide="wrench" size="24" style="color: var(--accent-ink);"></i>
            <span style="font-size: 12px; font-weight: 500;">New Service</span>
          </a>
          <a href="#/sales" class="btn" style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; text-decoration: none; color: var(--text);">
            <i data-lucide="shopping-cart" size="24" style="color: var(--success);"></i>
            <span style="font-size: 12px; font-weight: 500;">New Sale</span>
          </a>
          <a href="#/inventory" class="btn" style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; text-decoration: none; color: var(--text);">
            <i data-lucide="package" size="24" style="color: var(--warning);"></i>
            <span style="font-size: 12px; font-weight: 500;">Stock Add</span>
          </a>
          <a href="#/parcels" class="btn" style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; text-decoration: none; color: var(--text);">
            <i data-lucide="truck" size="24" style="color: var(--info);"></i>
            <span style="font-size: 12px; font-weight: 500;">Parcels</span>
          </a>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }
  if (routeName === "employees") {
    renderEmployeesView(containerEl);
    return;
  }
  if (routeName === "service") {
    renderServiceView(containerEl);
    return;
  }
  if (routeName === "engineer") {
    renderEngineerDashboard(containerEl);
    return;
  }
  if (routeName === "inventory") {
    renderInventoryView(containerEl);
    return;
  }
  if (routeName === "sales") {
    renderSalesView(containerEl);
    return;
  }
  if (routeName === "customers") {
    renderCustomersView(containerEl);
    return;
  }
  if (routeName === "suppliers") {
    renderSuppliersView(containerEl);
    return;
  }
  if (routeName === "payments") {
    renderPaymentsView(containerEl);
    return;
  }
  if (routeName === "parcels") {
    renderParcelsView(containerEl);
    return;
  }
  if (routeName === "returns") {
    renderReturnsView(containerEl);
    return;
  }
  if (routeName === "pending-orders") {
    renderPendingOrdersView(containerEl);
    return;
  }
  if (routeName === "history") {
    renderHistoryView(containerEl);
    return;
  }
  if (routeName === "reports") {
    renderReportsView(containerEl);
    return;
  }
  if (routeName === "settings") {
    renderSettingsView(containerEl);
    return;
  }
  if (routeName === "audit") {
    renderAuditView(containerEl);
    return;
  }
  if (routeName === "notifications") {
    renderNotificationsView(containerEl);
    return;
  }
  if (routeName === "trash") {
    renderTrashView(containerEl);
    return;
  }
  // Placeholder views for other modules until their phase
  containerEl.innerHTML = `
    <div class="card">
      <h2>Module: ${routeName.toUpperCase()}</h2>
      <p style="margin-top: 10px; color: var(--text-muted);">This module is active and ready. Full feature implementation coming in its designated phase.</p>
    </div>
  `;
}

function setActiveNav(hash) {
  document.querySelectorAll(".nav-item, .mobile-nav-item").forEach(el => {
    if (el.getAttribute("href") === hash) {
      el.classList.add("active");
    } else {
      el.classList.remove("active");
    }
  });
}
