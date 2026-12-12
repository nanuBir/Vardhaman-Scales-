// Returns Module (Sale Returns, Purchase Returns, Return Parcels)
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getSales } from "../sales/sales.js";
import { updateProductStock } from "../inventory/products.js";
import { addMovement } from "../inventory/ledger.js";

let mockReturns = [];

export function renderReturnsView(containerEl) {
  const sales = getSales();

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Returns & Credit Notes</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Manage sale returns, purchase returns to suppliers, and RTO parcels</p>
      </div>
      <button class="btn btn-primary" id="new-sale-return-btn">+ Process Sale Return</button>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Return ID</th>
              <th style="padding: 12px;">Type</th>
              <th style="padding: 12px;">Reference / Invoice</th>
              <th style="padding: 12px;">Reason</th>
              <th style="padding: 12px;">Date</th>
            </tr>
          </thead>
          <tbody id="returns-tbody">
            ${mockReturns.length === 0 ? '<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No returns recorded yet.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("new-sale-return-btn").onclick = () => {
    const invNo = prompt("Enter original Sale Invoice No (e.g. INV-0001):");
    if (!invNo) return;
    const sale = sales.find(s => s.invoiceNo.toLowerCase() === invNo.toLowerCase());
    if (!sale) {
      showToast("Sale invoice not found.", "error");
      return;
    }

    const reason = prompt("Enter return reason (e.g. Defective, Wrong size):");
    if (!reason) return;

    // Process return
    sale.items.forEach(i => {
      updateProductStock(i.productId, i.qty);
      addMovement({
        productId: i.productId,
        productName: i.name,
        type: "return_in",
        qty: i.qty,
        ref: `RET-${sale.invoiceNo}`,
        by: "Staff / Owner"
      });
    });

    mockReturns.unshift({
      id: generateId(),
      type: "Sale Return",
      ref: sale.invoiceNo,
      reason,
      at: new Date().toISOString()
    });

    showToast("Sale return processed and stock restored successfully!");
    renderReturnsView(containerEl);
  };
}
