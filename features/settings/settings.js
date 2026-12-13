// Settings & Shop Profile Module
import { store } from "../../core/state.js";
import { showConfirm, showToast } from "../../core/ui.js";
import {
  getDemoSummary,
  hasDemoData,
  loadDemoData,
  removeDemoData
} from "../../core/demo-data.js";

function demoSummaryHtml() {
  const summary = getDemoSummary();
  if (!summary) {
    return `
      <p style="font-size: 13px; color: var(--text-muted); margin: 10px 0 0;">
        No demo data loaded. Real records are never modified — demo rows live in a separate
        store tagged <code>isDemo: true</code> and are only merged inside Reports &amp; Dashboard.
      </p>
    `;
  }

  const counts = summary.counts;
  const generated = new Date(summary.generatedAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return `
    <div class="demo-grid">
      <div class="demo-stat"><span>Days</span><strong>${summary.days}</strong></div>
      <div class="demo-stat"><span>Sales</span><strong>${counts.sales}</strong></div>
      <div class="demo-stat"><span>Services</span><strong>${counts.tickets}</strong></div>
      <div class="demo-stat"><span>Parcels</span><strong>${counts.parcels}</strong></div>
      <div class="demo-stat"><span>Orders</span><strong>${counts.orders}</strong></div>
      <div class="demo-stat"><span>Expenses</span><strong>${counts.expenses}</strong></div>
      <div class="demo-stat"><span>Products</span><strong>${counts.products}</strong></div>
      <div class="demo-stat"><span>Customers</span><strong>${counts.customers}</strong></div>
    </div>
    <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 10px;">
      Generated ${generated}. Remove demo data anytime — only tagged records are deleted.
    </p>
  `;
}

export function renderSettingsView(containerEl) {
  const state = store.getState();
  if (state.role !== "owner") {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Only shop owners can access settings.</p></div>`;
    return;
  }

  const shop = state.shopSettings || {};
  const loaded = hasDemoData();

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 22px; font-weight: 600;">Shop Settings & Configuration</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Manage shop profile, thermal printer calibration, tax, and backups</p>
    </div>

    <div class="card glass" style="max-width: 700px; padding: 28px; margin-bottom: 24px;">
      <h3 style="margin-bottom: 16px;">Shop Profile</h3>
      <form id="settings-form" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 220px;">
            <label style="font-size: 13px; font-weight: 500;">Shop Name *</label>
            <input type="text" id="set-name" required value="${shop.shopName || 'Vardhaman Scales'}" style="margin-top: 4px;">
          </div>
          <div style="flex: 1; min-width: 220px;">
            <label style="font-size: 13px; font-weight: 500;">Shop Phone (Used on labels/invoices) *</label>
            <input type="text" id="set-phone" required value="${shop.phone || '+91 9876543210'}" style="margin-top: 4px;">
          </div>
        </div>

        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 220px;">
            <label style="font-size: 13px; font-weight: 500;">GSTIN *</label>
            <input type="text" id="set-gstin" required value="${shop.gstin || '27AAAAA0000A1Z5'}" style="margin-top: 4px;">
          </div>
          <div style="flex: 1; min-width: 220px;">
            <label style="font-size: 13px; font-weight: 500;">UPI ID for QR *</label>
            <input type="text" id="set-upi" required value="${shop.upiId || 'vardhaman@upi'}" style="margin-top: 4px;">
          </div>
        </div>

        <div>
          <label style="font-size: 13px; font-weight: 500;">Shop Address *</label>
          <textarea id="set-address" required rows="2" style="margin-top: 4px;">${shop.address || 'Market Yard, India'}</textarea>
        </div>

        <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
          <button type="submit" class="btn btn-primary">Save Settings</button>
        </div>
      </form>
    </div>

    <div class="card glass" style="max-width: 700px; padding: 24px; margin-bottom: 24px;">
      <div class="demo-head">
        <div>
          <h3>Demo data</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px; max-width: 46ch;">
            60 days of realistic shop activity — sales, services, parcels, pending orders and expenses —
            so every report and chart can be tested without touching real records.
          </p>
        </div>
        <span class="badge ${loaded ? "badge-warning" : "badge-success"}" data-demo-badge>
          ${loaded ? "Demo loaded" : "Not loaded"}
        </span>
      </div>

      <div data-demo-summary>${demoSummaryHtml()}</div>

      <div class="demo-actions">
        <button class="btn btn-primary" type="button" data-demo-load>
          ${loaded ? "Regenerate demo data" : "Load demo data"}
        </button>
        <button class="btn" type="button" data-demo-remove ${loaded ? "" : "disabled"}>
          Remove demo data
        </button>
        <a class="btn btn-ghost" href="#/reports">Open reports →</a>
      </div>
    </div>
  `;

  const summaryEl = containerEl.querySelector("[data-demo-summary]");
  const badgeEl = containerEl.querySelector("[data-demo-badge]");
  const loadBtn = containerEl.querySelector("[data-demo-load]");
  const removeBtn = containerEl.querySelector("[data-demo-remove]");

  const syncDemoUi = () => {
    const isLoaded = hasDemoData();
    badgeEl.textContent = isLoaded ? "Demo loaded" : "Not loaded";
    badgeEl.className = `badge ${isLoaded ? "badge-warning" : "badge-success"}`;
    loadBtn.textContent = isLoaded ? "Regenerate demo data" : "Load demo data";
    removeBtn.disabled = !isLoaded;
    summaryEl.innerHTML = demoSummaryHtml();
  };

  loadBtn.onclick = () => {
    loadBtn.disabled = true;
    try {
      const summary = loadDemoData();
      showToast(`Demo data ready: ${summary.counts.sales} sales across ${summary.days} days.`);
    } catch (err) {
      showToast("Demo data could not be generated. Storage may be full.", "error");
      console.error(err);
    } finally {
      loadBtn.disabled = false;
      syncDemoUi();
    }
  };

  removeBtn.onclick = () => {
    showConfirm(
      "Remove demo data?",
      "Only generated demo records will be deleted. Real shop data stays untouched.",
      () => {
        removeDemoData();
        syncDemoUi();
        showToast("Demo data removed.");
      }
    );
  };

  document.getElementById("settings-form").onsubmit = (e) => {
    e.preventDefault();
    const newSettings = {
      shopName: document.getElementById("set-name").value,
      phone: document.getElementById("set-phone").value,
      gstin: document.getElementById("set-gstin").value,
      upiId: document.getElementById("set-upi").value,
      address: document.getElementById("set-address").value
    };

    store.setState({ shopSettings: newSettings });
    showToast("Shop settings saved successfully!");
  };
}
