// Inventory Reports Module
import { formatCurrency } from "../../core/utils.js";
import { getProducts } from "../inventory/products.js";

export function renderInventoryReport(containerEl) {
  const products = getProducts();
  const totalStock = products.reduce((sum, p) => sum + p.stockQty, 0);
  const totalVal = products.reduce((sum, p) => sum + (p.sellingPrice * p.stockQty), 0);
  const lowStock = products.filter(p => p.stockQty > 0 && p.stockQty <= p.minStock).length;
  const outStock = products.filter(p => p.stockQty === 0).length;

  containerEl.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--accent-ink);">${formatCurrency(totalVal)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Inventory Selling Value</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--warning);">${lowStock}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Low Stock Items</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--danger);">${outStock}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Out of Stock Items</div>
      </div>
    </div>
  `;
}
