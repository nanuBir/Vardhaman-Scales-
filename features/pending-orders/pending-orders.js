// Pending Orders Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getCustomers } from "../customers/customers.js";

let mockPendingOrders = [
  {
    id: "po1",
    customerName: "Amit Patel",
    mobile: "9123456789",
    items: "Heavy Duty Platform Scale 100kg",
    qty: 1,
    advancePaid: 1000,
    expectedDate: new Date(Date.now() + 86400000*3).toISOString().split('T')[0],
    priority: "Urgent",
    status: "Ordered from Supplier",
    createdAt: new Date().toISOString()
  }
];

export function getPendingOrders() {
  return mockPendingOrders;
}

export function renderPendingOrdersView(containerEl) {
  const customers = getCustomers();

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Customer Pending Orders</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Track advance customer orders for items to be procured or delivered</p>
      </div>
      <button class="btn btn-primary" id="new-po-btn">+ New Pending Order</button>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Customer</th>
              <th style="padding: 12px;">Items & Qty</th>
              <th style="padding: 12px;">Advance Paid</th>
              <th style="padding: 12px;">Expected Date</th>
              <th style="padding: 12px;">Status</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="po-tbody">
            ${renderPendingRows(mockPendingOrders)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("new-po-btn").onclick = () => openNewPendingOrderModal(customers);
  bindPOActions();
}

function renderPendingRows(orders) {
  if (orders.length === 0) {
    return `<tr><td colspan="6" style="padding: 24px; text-align: center; color: var(--text-muted);">No pending orders found.</td></tr>`;
  }
  return orders.map(o => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 12px; font-weight: 600;">${o.customerName}<br><span style="font-size: 11px; color: var(--text-muted);">${o.mobile}</span></td>
      <td style="padding: 12px;">${o.items} (Qty: ${o.qty})</td>
      <td style="padding: 12px;">${formatCurrency(o.advancePaid)}</td>
      <td style="padding: 12px; font-size: 13px;">${o.expectedDate}</td>
      <td style="padding: 12px;"><span class="badge badge-warning">${o.status}</span></td>
      <td style="padding: 12px;">
        <button class="btn btn-primary convert-sale-btn" data-id="${o.id}" style="padding: 4px 8px; font-size: 12px;">Convert to Sale</button>
      </td>
    </tr>
  `).join("");
}

function bindPOActions() {
  document.querySelectorAll(".convert-sale-btn").forEach(btn => {
    btn.onclick = () => {
      const o = mockPendingOrders.find(item => item.id === btn.dataset.id);
      if (o) {
        o.status = "Delivered";
        showToast(`Order for ${o.customerName} converted to Sale & Delivered!`);
        renderPendingOrdersView(document.getElementById("app-view"));
      }
    };
  });
}

function openNewPendingOrderModal(customers) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 500px; width: 100%; padding: 24px;">
      <h3 style="margin-bottom: 16px;">New Pending Customer Order</h3>
      <form id="po-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-size: 13px; font-weight: 500;">Customer *</label>
          <select id="po-customer" required style="margin-top: 4px;">
            ${customers.map(c => `<option value="${c.name}|${c.mobile}">${c.name} (${c.mobile})</option>`).join("")}
          </select>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Items description *</label>
          <input type="text" id="po-items" required placeholder="e.g. Table Scale 50kg" style="margin-top: 4px;">
        </div>
        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Quantity *</label>
            <input type="number" id="po-qty" required value="1" min="1" style="margin-top: 4px;">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Advance Paid (₹)</label>
            <input type="number" id="po-advance" value="0" style="margin-top: 4px;">
          </div>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Expected Date *</label>
          <input type="date" id="po-date" required value="${new Date().toISOString().split('T')[0]}" style="margin-top: 4px;">
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="po-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Pending Order</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#po-cancel").onclick = () => modal.remove();
  modal.querySelector("#po-form").onsubmit = (e) => {
    e.preventDefault();
    const [customerName, mobile] = modal.querySelector("#po-customer").value.split("|");

    mockPendingOrders.unshift({
      id: generateId(),
      customerName,
      mobile,
      items: modal.querySelector("#po-items").value,
      qty: parseInt(modal.querySelector("#po-qty").value) || 1,
      advancePaid: parseFloat(modal.querySelector("#po-advance").value) || 0,
      expectedDate: modal.querySelector("#po-date").value,
      priority: "Normal",
      status: "Pending",
      createdAt: new Date().toISOString()
    });

    showToast("Pending order created successfully!");
    modal.remove();
    renderPendingOrdersView(document.getElementById("app-view"));
  };
}
