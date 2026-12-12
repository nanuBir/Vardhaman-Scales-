// Money & Financial Reports Module
import { store } from "../../core/state.js";
import { formatCurrency } from "../../core/utils.js";
import { getCustomers } from "../customers/customers.js";
import { getSuppliersList } from "../suppliers/suppliers.js";

export function renderMoneyReport(containerEl) {
  const state = store.getState();
  const showFinancials = state.role === "owner";

  if (!showFinancials) {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Financial and profit reports are restricted to shop owners only.</p></div>`;
    return;
  }

  const customers = getCustomers();
  const suppliers = getSuppliersList();
  const totalReceivable = customers.reduce((sum, c) => sum + (c.totalDue || 0), 0);
  const totalPayable = suppliers.reduce((sum, s) => sum + (s.payableBalance || 0), 0);

  containerEl.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--danger);">${formatCurrency(totalReceivable)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Customer Receivables (Dues)</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--warning);">${formatCurrency(totalPayable)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Supplier Payables</div>
      </div>
    </div>
  `;
}
