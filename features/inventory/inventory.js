// Inventory Main Hub Module
import { renderProductsView, getProducts } from "./products.js";
import { renderStockAddView } from "./stock-add.js";
import { renderStockLedgerView } from "./ledger.js";

export function renderInventoryView(containerEl) {
  const products = getProducts();
  const totalItems = products.reduce((sum, p) => sum + p.stockQty, 0);
  const totalValue = products.reduce((sum, p) => sum + (p.sellingPrice * p.stockQty), 0);
  const lowStockCount = products.filter(p => p.stockQty > 0 && p.stockQty <= p.minStock).length;
  const outStockCount = products.filter(p => p.stockQty === 0).length;

  containerEl.innerHTML = `
    <!-- Inventory Header & Summary Cards -->
    <div style="margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 22px; font-weight: 600;">Inventory & Stock Management</h2>
          <p style="color: var(--text-muted); font-size: 13px;">Manage stock levels, purchases, pricing & barcode labels</p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px;">
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 22px; font-weight: 700; color: var(--accent-ink);">${products.length}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Total Products</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;">
          <div style="font-size: 22px; font-weight: 700; color: var(--success);">${totalItems} units</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Total Stock Qty</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;" id="card-low-stock" style="cursor:pointer;">
          <div style="font-size: 22px; font-weight: 700; color: var(--warning);">${lowStockCount}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Low Stock Items</div>
        </div>
        <div class="card" style="padding: 16px; text-align: center;" id="card-out-stock" style="cursor:pointer;">
          <div style="font-size: 22px; font-weight: 700; color: var(--danger);">${outStockCount}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Out of Stock</div>
        </div>
      </div>
    </div>

    <!-- Inventory Sub-Tabs -->
    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
      <button class="btn btn-primary inv-subtab" data-tab="products">Products List</button>
      <button class="btn inv-subtab" data-tab="stock-add">Stock Add (Purchase)</button>
      <button class="btn inv-subtab" data-tab="ledger">Stock Ledger</button>
    </div>

    <div id="inv-sub-content">
      <!-- Sub-view rendered here -->
    </div>
  `;

  const subContainer = document.getElementById("inv-sub-content");
  renderProductsView(subContainer);

  document.querySelectorAll(".inv-subtab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".inv-subtab").forEach(b => { b.classList.remove("btn-primary"); b.classList.add("btn"); });
      btn.classList.add("btn-primary");
      const tab = btn.dataset.tab;
      if (tab === "products") renderProductsView(subContainer);
      if (tab === "stock-add") renderStockAddView(subContainer);
      if (tab === "ledger") renderStockLedgerView(subContainer);
    };
  });
}
