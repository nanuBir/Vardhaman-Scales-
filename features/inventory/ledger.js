// Stock Ledger & Movements Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getProducts } from "./products.js";

let mockMovements = [
  {
    id: "m1",
    productName: "Digital Table Scale 30kg",
    type: "purchase",
    qty: 15,
    ref: "INV-1024",
    by: "Admin",
    at: new Date().toISOString()
  },
  {
    id: "m2",
    productName: "Table Top Scale 10kg",
    type: "purchase",
    qty: 5,
    ref: "INV-1022",
    by: "Admin",
    at: new Date(Date.now() - 86400000).toISOString()
  }
];

export function getMovements() { return mockMovements; }

export function addMovement(movement) {
  mockMovements.unshift({
    id: generateId(),
    ...movement,
    at: new Date().toISOString()
  });
}

export function renderStockLedgerView(containerEl) {
  const state = store.getState();
  const products = getProducts();

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Stock Ledger & Movements</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Audit trail of all inventory purchases, sales and adjustments</p>
      </div>
      ${state.role === 'owner' || state.role === 'manager' ? `
        <button class="btn btn-primary" id="manual-adjust-btn">⚙️ Manual Adjustment</button>
      ` : ''}
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Date / Time</th>
              <th style="padding: 12px;">Product</th>
              <th style="padding: 12px;">Movement Type</th>
              <th style="padding: 12px;">Quantity</th>
              <th style="padding: 12px;">Reference / Reason</th>
              <th style="padding: 12px;">User</th>
            </tr>
          </thead>
          <tbody id="ledger-tbody">
            ${renderLedgerRows(mockMovements)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const adjustBtn = document.getElementById("manual-adjust-btn");
  if (adjustBtn) {
    adjustBtn.onclick = () => openManualAdjustmentModal(products);
  }
}

function renderLedgerRows(movements) {
  if (movements.length === 0) {
    return `<tr><td colspan="6" style="padding: 24px; text-align: center; color: var(--text-muted);">No stock movements recorded yet.</td></tr>`;
  }

  return movements.map(m => {
    let badge = "badge-success";
    if (m.type === "sale" || m.type === "service_use" || m.type === "damage") badge = "badge-danger";
    if (m.type === "adjustment") badge = "badge-warning";

    return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 12px; font-size: 13px; color: var(--text-muted);">${new Date(m.at).toLocaleString()}</td>
        <td style="padding: 12px; font-weight: 500;">${m.productName}</td>
        <td style="padding: 12px;"><span class="badge ${badge}">${m.type}</span></td>
        <td style="padding: 12px; font-weight: 600; color: ${m.qty > 0 ? 'var(--success)' : 'var(--danger)'};">${m.qty > 0 ? '+' + m.qty : m.qty}</td>
        <td style="padding: 12px;">${m.ref}</td>
        <td style="padding: 12px; font-size: 13px;">${m.by}</td>
      </tr>
    `;
  }).join("");
}

function openManualAdjustmentModal(products) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 480px; width: 100%; padding: 24px;">
      <h3 style="margin-bottom: 16px;">Manual Stock Adjustment</h3>
      <form id="adj-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-size: 13px; font-weight: 500;">Select Product *</label>
          <select id="adj-product" required style="margin-top: 4px;">
            ${products.map(p => `<option value="${p.id}">${p.name} (Current Stock: ${p.stockQty})</option>`).join("")}
          </select>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Adjustment Qty (+ or -) *</label>
          <input type="number" id="adj-qty" required placeholder="e.g. +5 or -2" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Reason for Adjustment *</label>
          <textarea id="adj-reason" required placeholder="e.g. Physical stock audit correction, breakage..." rows="2" style="margin-top: 4px;"></textarea>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="adj-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Apply Adjustment</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#adj-cancel").onclick = () => modal.remove();
  modal.querySelector("#adj-form").onsubmit = (e) => {
    e.preventDefault();
    const prodId = modal.querySelector("#adj-product").value;
    const qty = parseInt(modal.querySelector("#adj-qty").value) || 0;
    const reason = modal.querySelector("#adj-reason").value;

    const prod = products.find(p => p.id === prodId);
    if (prod) {
      prod.stockQty = Math.max(0, prod.stockQty + qty);
      addMovement({
        productId: prod.id,
        productName: prod.name,
        type: "adjustment",
        qty,
        ref: reason,
        by: "Owner / Manager"
      });
      showToast("Stock adjusted successfully!");
      modal.remove();
      renderStockLedgerView(document.getElementById("app-view"));
    }
  };
}
