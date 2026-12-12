// Payments & Due Collections Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getCustomers } from "../customers/customers.js";
import { getSuppliersList } from "../suppliers/suppliers.js";

let mockPayments = [];

export function renderPaymentsView(containerEl) {
  const customers = getCustomers();
  const suppliers = getSuppliersList();

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600;">Payments & Due Collections</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Receive customer dues and make supplier payments</p>
    </div>

    <div class="card glass" style="max-width: 600px; padding: 24px; margin-bottom: 24px;">
      <h3 style="margin-bottom: 16px;">Record Payment Entry</h3>
      <form id="payment-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Payment Type *</label>
            <select id="pay-type" style="margin-top: 4px;">
              <option value="customer_in">Receive from Customer (Due Collection)</option>
              <option value="supplier_out">Pay to Supplier</option>
            </select>
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;" id="party-label">Select Customer *</label>
            <select id="pay-party" required style="margin-top: 4px;">
              ${customers.map(c => `<option value="${c.name}">${c.name} (Due: ${formatCurrency(c.totalDue || 0)})</option>`).join("")}
            </select>
          </div>
        </div>

        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Amount (₹) *</label>
            <input type="number" id="pay-amount" required placeholder="0" style="margin-top: 4px;">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Payment Mode</label>
            <select id="pay-mode" style="margin-top: 4px;">
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        </div>

        <div>
          <label style="font-size: 13px; font-weight: 500;">Notes / Reference</label>
          <input type="text" id="pay-notes" placeholder="Optional notes or cheque #..." style="margin-top: 4px;">
        </div>

        <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
          <button type="submit" class="btn btn-primary">Record Payment</button>
        </div>
      </form>
    </div>
  `;

  const typeSelect = document.getElementById("pay-type");
  const partyLabel = document.getElementById("party-label");
  const partySelect = document.getElementById("pay-party");

  typeSelect.onchange = (e) => {
    if (e.target.value === "customer_in") {
      partyLabel.textContent = "Select Customer *";
      partySelect.innerHTML = customers.map(c => `<option value="${c.name}">${c.name} (Due: ${formatCurrency(c.totalDue || 0)})</option>`).join("");
    } else {
      partyLabel.textContent = "Select Supplier *";
      partySelect.innerHTML = suppliers.map(s => `<option value="${s.name}">${s.name} (Payable: ${formatCurrency(s.payableBalance || 0)})</option>`).join("");
    }
  };

  document.getElementById("payment-form").onsubmit = (e) => {
    e.preventDefault();
    const type = typeSelect.value;
    const party = partySelect.value;
    const amount = parseFloat(document.getElementById("pay-amount").value) || 0;
    const mode = document.getElementById("pay-mode").value;
    const notes = document.getElementById("pay-notes").value;

    mockPayments.unshift({
      id: generateId(),
      type,
      party,
      amount,
      mode,
      notes,
      at: new Date().toISOString()
    });

    if (type === "customer_in") {
      const c = customers.find(item => item.name === party);
      if (c) c.totalDue = Math.max(0, (c.totalDue || 0) - amount);
    } else {
      const s = suppliers.find(item => item.name === party);
      if (s) s.payableBalance = Math.max(0, (s.payableBalance || 0) - amount);
    }

    showToast("Payment recorded successfully!");
    document.getElementById("payment-form").reset();
  };
}
