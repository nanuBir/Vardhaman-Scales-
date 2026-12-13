// Stock Add / Purchase Entry Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getProducts, updateProductStock } from "./products.js";

let mockPurchases = [];
let mockSuppliers = [
  { id: "s1", name: "Vardhaman Weighing Tech Mfg", contact: "9876543210" },
  { id: "s2", name: "Apex Scales Importers", contact: "9123456789" }
];

export function getSuppliers() { return mockSuppliers; }

export function renderStockAddView(containerEl) {
  const products = getProducts();
  let purchaseLines = [];

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600;">Stock Add (Purchase Entry)</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Record supplier purchases and add stock to inventory</p>
    </div>

    <div class="card glass" style="padding: 24px; margin-bottom: 24px;">
      <form id="purchase-form" style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <div style="flex: 2; min-width: 220px;">
            <label style="font-size: 13px; font-weight: 500;">Supplier Name *</label>
            <select id="p-supplier" required style="margin-top: 4px;">
              ${mockSuppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join("")}
              <option value="NEW">+ Add New Supplier</option>
            </select>
          </div>
          <div style="flex: 1; min-width: 160px;">
            <label style="font-size: 13px; font-weight: 500;">Invoice No *</label>
            <input type="text" id="p-invoice" required value="INV-${Math.floor(1000+Math.random()*9000)}" style="margin-top: 4px;">
          </div>
          <div style="flex: 1; min-width: 160px;">
            <label style="font-size: 13px; font-weight: 500;">Purchase Date *</label>
            <input type="date" id="p-date" required value="${new Date().toISOString().split('T')[0]}" style="margin-top: 4px;">
          </div>
        </div>

        <hr style="border: none; border-top: 1px solid var(--border); margin: 8px 0;">

        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h4 style="font-size: 15px; font-weight: 600;">Purchase Items</h4>
            <button type="button" class="btn btn-primary" id="add-purchase-line-btn" style="padding: 6px 12px; font-size: 12px;">+ Add Product Line</button>
          </div>

          <div class="card" style="background: var(--surface-2); padding: 12px;">
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; text-align: left;" id="purchase-lines-table">
                <thead>
                  <tr style="border-bottom: 1px solid var(--border); font-size: 12px; color: var(--text-muted);">
                    <th style="padding: 8px;">Product</th>
                    <th style="padding: 8px;">Qty</th>
                    <th style="padding: 8px;">Purchase Price (₹)</th>
                    <th style="padding: 8px;">Selling Price (₹)</th>
                    <th style="padding: 8px;">Total (₹)</th>
                    <th style="padding: 8px;"></th>
                  </tr>
                </thead>
                <tbody id="purchase-tbody">
                  <tr><td colspan="6" style="padding: 16px; text-align: center; color: var(--text-muted);">No items added to purchase yet. Click "+ Add Product Line".</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; align-items: center; gap: 24px; margin-top: 8px;">
          <div style="font-size: 16px;">
            <strong>Total Amount: </strong><span id="purchase-grand-total" style="color: var(--accent-ink); font-weight: 700;">₹0</span>
          </div>
          <button type="submit" class="btn btn-primary" style="padding: 10px 24px;">Save Purchase & Update Stock</button>
        </div>
      </form>
    </div>
  `;

  const supSelect = document.getElementById("p-supplier");
  supSelect.onchange = (e) => {
    if (e.target.value === "NEW") {
      const newSup = prompt("Enter new supplier name:");
      if (newSup) {
        mockSuppliers.push({ id: generateId(), name: newSup, contact: "" });
        supSelect.innerHTML = mockSuppliers.map(s => `<option value="${s.name}" ${s.name === newSup ? 'selected' : ''}>${s.name}</option>`).join("") + '<option value="NEW">+ Add New Supplier</option>';
      } else {
        supSelect.selectedIndex = 0;
      }
    }
  };

  document.getElementById("add-purchase-line-btn").onclick = () => {
    const prod = products[0];
    purchaseLines.push({
      productId: prod ? prod.id : "",
      name: prod ? prod.name : "New Product",
      qty: 1,
      purchasePrice: prod ? prod.purchasePrice : 1000,
      sellingPrice: prod ? prod.sellingPrice : 1500
    });
    renderPurchaseLines(products, purchaseLines);
  };

  document.getElementById("purchase-form").onsubmit = (e) => {
    e.preventDefault();
    if (purchaseLines.length === 0) {
      showToast("Please add at least one product line to purchase.", "error");
      return;
    }

    const supplier = supSelect.value;
    const invoiceNo = document.getElementById("p-invoice").value;
    const date = document.getElementById("p-date").value;
    const totalAmount = purchaseLines.reduce((sum, l) => sum + (l.purchasePrice * l.qty), 0);

    // Save purchase record & update product stock
    purchaseLines.forEach(line => {
      updateProductStock(line.productId, line.qty);
    });

    mockPurchases.unshift({
      id: generateId(),
      supplier,
      invoiceNo,
      date,
      lines: purchaseLines,
      totalAmount,
      createdAt: new Date().toISOString()
    });

    showToast("Purchase recorded and stock updated successfully!");
    purchaseLines = [];
    renderPurchaseLines(products, purchaseLines);
    document.getElementById("purchase-form").reset();
  };
}

function renderPurchaseLines(products, lines) {
  const tbody = document.getElementById("purchase-tbody");
  if (!tbody) return;

  if (lines.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="padding: 16px; text-align: center; color: var(--text-muted);">No items added to purchase yet. Click "+ Add Product Line".</td></tr>`;
    document.getElementById("purchase-grand-total").textContent = formatCurrency(0);
    return;
  }

  tbody.innerHTML = lines.map((l, idx) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 8px;">
        <select class="line-prod" data-idx="${idx}" style="font-size: 12px; width: 100%;">
          ${products.map(p => `<option value="${p.id}" ${p.id === l.productId ? 'selected' : ''}>${p.name} (SKU: ${p.sku})</option>`).join("")}
        </select>
      </td>
      <td style="padding: 8px;"><input type="number" class="line-qty" data-idx="${idx}" value="${l.qty}" min="1" style="width: 70px; font-size: 12px;"></td>
      <td style="padding: 8px;"><input type="number" class="line-purchase" data-idx="${idx}" value="${l.purchasePrice}" style="width: 90px; font-size: 12px;"></td>
      <td style="padding: 8px;"><input type="number" class="line-selling" data-idx="${idx}" value="${l.sellingPrice}" style="width: 90px; font-size: 12px;"></td>
      <td style="padding: 8px; font-weight: 600;">${formatCurrency(l.purchasePrice * l.qty)}</td>
      <td style="padding: 8px;"><button type="button" class="btn remove-line" data-idx="${idx}" style="padding: 2px 6px; font-size: 11px;">✕</button></td>
    </tr>
  `).join("");

  const grandTotal = lines.reduce((sum, l) => sum + (l.purchasePrice * l.qty), 0);
  document.getElementById("purchase-grand-total").textContent = formatCurrency(grandTotal);

  // Bind line edits
  tbody.querySelectorAll(".line-prod").forEach(sel => {
    sel.onchange = (e) => {
      const idx = parseInt(e.target.dataset.idx);
      const prod = products.find(p => p.id === e.target.value);
      if (prod) {
        lines[idx].productId = prod.id;
        lines[idx].name = prod.name;
        lines[idx].purchasePrice = prod.purchasePrice;
        lines[idx].sellingPrice = prod.sellingPrice;
        renderPurchaseLines(products, lines);
      }
    };
  });

  tbody.querySelectorAll(".line-qty").forEach(input => {
    input.oninput = (e) => {
      const idx = parseInt(e.target.dataset.idx);
      lines[idx].qty = parseInt(e.target.value) || 1;
      renderPurchaseLines(products, lines);
    };
  });

  tbody.querySelectorAll(".line-purchase").forEach(input => {
    input.oninput = (e) => {
      const idx = parseInt(e.target.dataset.idx);
      lines[idx].purchasePrice = parseFloat(e.target.value) || 0;
      renderPurchaseLines(products, lines);
    };
  });

  tbody.querySelectorAll(".line-selling").forEach(input => {
    input.oninput = (e) => {
      const idx = parseInt(e.target.dataset.idx);
      lines[idx].sellingPrice = parseFloat(e.target.value) || 0;
      renderPurchaseLines(products, lines);
    };
  });

  tbody.querySelectorAll(".remove-line").forEach(btn => {
    btn.onclick = (e) => {
      const idx = parseInt(e.target.dataset.idx);
      lines.splice(idx, 1);
      renderPurchaseLines(products, lines);
    };
  });
}
