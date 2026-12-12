// Inventory Products Module
import { store } from "../../core/state.js";
import { showToast, showConfirm } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { openLabelPrintModal } from "./labels.js";

let mockProducts = [
  {
    id: "p1",
    name: "Digital Table Scale 30kg",
    sku: "SCL-30K",
    barcode: "8901234567890",
    brand: "Vardhaman",
    category: "Table Scales",
    unit: "pcs",
    purchasePrice: 2500,
    sellingPrice: 3800,
    mrp: 4500,
    stockQty: 15,
    minStock: 3,
    rack: "RACK-A1",
    serialTracked: false,
    active: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "p2",
    name: "Table Top Scale 10kg",
    sku: "SCL-10K",
    barcode: "8901234567891",
    brand: "Phoenix",
    category: "Table Scales",
    unit: "pcs",
    purchasePrice: 1800,
    sellingPrice: 2800,
    mrp: 3200,
    stockQty: 2, // Low stock (< minStock 5)
    minStock: 5,
    rack: "RACK-A2",
    serialTracked: false,
    active: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "p3",
    name: "Crane Scale 500kg Heavy",
    sku: "SCL-CRN",
    barcode: "8901234567892",
    brand: "Vardhaman",
    category: "Heavy Scales",
    unit: "pcs",
    purchasePrice: 8500,
    sellingPrice: 12500,
    mrp: 14000,
    stockQty: 0, // Out of stock
    minStock: 2,
    rack: "RACK-B1",
    serialTracked: true,
    active: true,
    createdAt: new Date().toISOString()
  }
];

export function getProducts() {
  return mockProducts;
}

export function updateProductStock(productId, qtyChange) {
  const p = mockProducts.find(item => item.id === productId);
  if (p) {
    p.stockQty = Math.max(0, (p.stockQty || 0) + qtyChange);
    return p;
  }
  return null;
}

export function renderProductsView(containerEl, filterMode = "all") {
  const state = store.getState();
  const hideCost = state.role === "staff" || state.role === "engineer";

  let list = mockProducts.filter(p => p.active !== false);
  if (filterMode === "low") {
    list = list.filter(p => p.stockQty > 0 && p.stockQty <= p.minStock);
  } else if (filterMode === "out") {
    list = list.filter(p => p.stockQty === 0);
  } else if (filterMode === "dead") {
    // Dead stock: no movement / stock > 0
    list = list.filter(p => p.stockQty > 5);
  }

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Inventory Products</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Manage items, pricing, stock levels & barcodes</p>
      </div>
      ${state.role !== 'engineer' ? `
        <div style="display: flex; gap: 8px;">
          <button class="btn" id="import-export-btn">📁 Import / Export</button>
          <button class="btn btn-primary" id="add-product-btn">+ Add Product</button>
        </div>
      ` : ''}
    </div>

    <!-- Filters & Search -->
    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
      <input type="text" id="prod-search" placeholder="Search by name, SKU, barcode..." style="flex: 1; min-width: 220px; font-size: 13px;">
      <select id="prod-filter-mode" style="width: 160px;">
        <option value="all" ${filterMode === 'all' ? 'selected' : ''}>All Stock</option>
        <option value="low" ${filterMode === 'low' ? 'selected' : ''}>Low Stock</option>
        <option value="out" ${filterMode === 'out' ? 'selected' : ''}>Out of Stock</option>
        <option value="dead" ${filterMode === 'dead' ? 'selected' : ''}>High / Dead Stock</option>
      </select>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Product / SKU</th>
              <th style="padding: 12px;">Category</th>
              ${!hideCost ? `<th style="padding: 12px;">Purchase (₹)</th>` : ``}
              <th style="padding: 12px;">Selling (₹)</th>
              <th style="padding: 12px;">Stock Qty</th>
              <th style="padding: 12px;">Status</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="products-tbody">
            ${renderProductRows(list, hideCost)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Bind actions
  document.getElementById("prod-search").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = list.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q));
    document.getElementById("products-tbody").innerHTML = renderProductRows(filtered, hideCost);
    bindProductActions();
  };

  document.getElementById("prod-filter-mode").onchange = (e) => {
    renderProductsView(containerEl, e.target.value);
  };

  const addBtn = document.getElementById("add-product-btn");
  if (addBtn) addBtn.onclick = () => openProductModal();

  const impExpBtn = document.getElementById("import-export-btn");
  if (impExpBtn) impExpBtn.onclick = () => {
    import("./import-export.js").then(m => m.openImportExportModal());
  };

  bindProductActions();
}

function renderProductRows(products, hideCost) {
  if (products.length === 0) {
    return `<tr><td colspan="7" style="padding: 24px; text-align: center; color: var(--text-muted);">No products found.</td></tr>`;
  }

  return products.map(p => {
    let badgeClass = "badge-success";
    let statusText = "In Stock";
    if (p.stockQty === 0) {
      badgeClass = "badge-danger";
      statusText = "Out of Stock";
    } else if (p.stockQty <= p.minStock) {
      badgeClass = "badge-warning";
      statusText = "Low Stock";
    }

    return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 12px;">
          <strong style="color: var(--text);">${p.name}</strong><br>
          <span style="font-size: 11px; color: var(--text-muted);">SKU: ${p.sku} | Barcode: ${p.barcode}</span>
        </td>
        <td style="padding: 12px;">${p.category || "General"}</td>
        ${!hideCost ? `<td style="padding: 12px;">${formatCurrency(p.purchasePrice)}</td>` : ``}
        <td style="padding: 12px; font-weight: 600;">${formatCurrency(p.sellingPrice)}</td>
        <td style="padding: 12px;"><strong>${p.stockQty}</strong> ${p.unit || 'pcs'}</td>
        <td style="padding: 12px;"><span class="badge ${badgeClass}">${statusText}</span></td>
        <td style="padding: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
          <button class="btn print-prod-label" data-id="${p.id}" style="padding: 4px 8px; font-size: 12px;">Label</button>
          <button class="btn edit-prod-btn" data-id="${p.id}" style="padding: 4px 8px; font-size: 12px;">Edit</button>
        </td>
      </tr>
    `;
  }).join("");
}

function bindProductActions() {
  document.querySelectorAll(".print-prod-label").forEach(btn => {
    btn.onclick = () => {
      const p = mockProducts.find(item => item.id === btn.dataset.id);
      if (p) openLabelPrintModal(p);
    };
  });
  document.querySelectorAll(".edit-prod-btn").forEach(btn => {
    btn.onclick = () => {
      const p = mockProducts.find(item => item.id === btn.dataset.id);
      if (p) openProductModal(p);
    };
  });
}

function openProductModal(product = null) {
  const isEdit = !!product;
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px;">
      <h3 style="margin-bottom: 16px;">${isEdit ? 'Edit Product' : 'Add New Product'}</h3>
      <form id="product-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; gap: 12px;">
          <div style="flex: 2;">
            <label style="font-size: 13px; font-weight: 500;">Product Name *</label>
            <input type="text" id="p-name" required value="${product?.name || ''}" placeholder="e.g. Table Scale 30kg">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">SKU</label>
            <input type="text" id="p-sku" value="${product?.sku || 'SKU-' + Math.floor(1000+Math.random()*9000)}" placeholder="SKU">
          </div>
        </div>

        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Barcode / Serial *</label>
            <input type="text" id="p-barcode" required value="${product?.barcode || Math.floor(8900000000000+Math.random()*1000000000)}" placeholder="Barcode">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Category</label>
            <input type="text" id="p-category" value="${product?.category || 'Table Scales'}" placeholder="Category">
          </div>
        </div>

        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Purchase Price (₹)</label>
            <input type="number" id="p-purchase" value="${product?.purchasePrice || 0}" placeholder="0">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Selling Price (₹) *</label>
            <input type="number" id="p-selling" required value="${product?.sellingPrice || 0}" placeholder="0">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">MRP (₹)</label>
            <input type="number" id="p-mrp" value="${product?.mrp || 0}" placeholder="0">
          </div>
        </div>

        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Initial Stock Qty</label>
            <input type="number" id="p-stock" value="${product?.stockQty || 0}" placeholder="0">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Min Stock (Alert)</label>
            <input type="number" id="p-min" value="${product?.minStock || 3}" placeholder="3">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Rack Location</label>
            <input type="text" id="p-rack" value="${product?.rack || 'RACK-A1'}" placeholder="Rack">
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="prod-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Update Product' : 'Save Product'}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#prod-cancel").onclick = () => modal.remove();
  modal.querySelector("#product-form").onsubmit = (e) => {
    e.preventDefault();
    const barcode = document.getElementById("p-barcode").value;
    const sku = document.getElementById("p-sku").value;

    // Check duplicate barcode or SKU
    const duplicate = mockProducts.find(p => (!isEdit || p.id !== product.id) && (p.barcode === barcode || p.sku === sku));
    if (duplicate) {
      showToast("A product with this Barcode or SKU already exists!", "error");
      return;
    }

    const payload = {
      id: isEdit ? product.id : generateId(),
      name: document.getElementById("p-name").value,
      sku,
      barcode,
      category: document.getElementById("p-category").value,
      brand: "Vardhaman",
      unit: "pcs",
      purchasePrice: parseFloat(document.getElementById("p-purchase").value) || 0,
      sellingPrice: parseFloat(document.getElementById("p-selling").value) || 0,
      mrp: parseFloat(document.getElementById("p-mrp").value) || 0,
      stockQty: parseFloat(document.getElementById("p-stock").value) || 0,
      minStock: parseFloat(document.getElementById("p-min").value) || 3,
      rack: document.getElementById("p-rack").value,
      serialTracked: false,
      active: true,
      updatedAt: new Date().toISOString()
    };

    if (isEdit) {
      const idx = mockProducts.findIndex(p => p.id === product.id);
      if (idx !== -1) mockProducts[idx] = { ...mockProducts[idx], ...payload };
      showToast("Product updated successfully!");
    } else {
      payload.createdAt = new Date().toISOString();
      mockProducts.unshift(payload);
      showToast("Product added successfully!");
    }

    modal.remove();
    renderProductsView(document.getElementById("app-view"));
  };
}
