// Settings & Shop Profile Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";

export function renderSettingsView(containerEl) {
  const state = store.getState();
  if (state.role !== "owner") {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Only shop owners can access settings.</p></div>`;
    return;
  }

  const shop = state.shopSettings || {};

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
  `;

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
