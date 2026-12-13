// Sales & Billing Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getProducts, updateProductStock } from "../inventory/products.js";
import { getCustomers, addCustomer } from "../customers/customers.js";
import { addMovement } from "../inventory/ledger.js";
import { openInvoicePrintModal } from "../invoice/invoice.js";

let mockSales = [
  {
    id: "sal1",
    invoiceNo: "INV-0001",
    customerName: "Rahul Sharma",
    mobile: "9876543210",
    items: [
      { productId: "p1", name: "Digital Table Scale 30kg", qty: 1, price: 3800 }
    ],
    subtotal: 3800,
    discount: 0,
    total: 3800,
    paymentMode: "UPI",
    received: 3800,
    balance: 0,
    status: "Completed",
    createdAt: new Date().toISOString()
  }
];

export function getSales() { return mockSales; }

export function renderSalesView(containerEl) {
  const state = store.getState();

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Sales & Billing</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Create retail sales, process payments & print invoices</p>
      </div>
      <button class="btn btn-primary" id="new-sale-btn">+ New Sale / Billing</button>
    </div>

    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px;">
      <input type="text" id="sale-search" placeholder="Search by invoice no, customer, mobile..." style="flex: 1; font-size: 13px;">
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Invoice #</th>
              <th style="padding: 12px;">Date</th>
              <th style="padding: 12px;">Customer</th>
              <th style="padding: 12px;">Total (₹)</th>
              <th style="padding: 12px;">Mode</th>
              <th style="padding: 12px;">Status</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="sales-tbody">
            ${renderSalesRows(mockSales)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("new-sale-btn").onclick = () => openNewSaleModal();
  document.getElementById("sale-search").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = mockSales.filter(s => s.invoiceNo.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q) || s.mobile.includes(q));
    document.getElementById("sales-tbody").innerHTML = renderSalesRows(filtered);
    bindSalesActions();
  };

  bindSalesActions();
}

function renderSalesRows(sales) {
  if (sales.length === 0) {
    return `<tr><td colspan="7" style="padding: 24px; text-align: center; color: var(--text-muted);">No sales invoices found.</td></tr>`;
  }
  return sales.map(s => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 12px; font-weight: 600; color: var(--accent-ink);">${s.invoiceNo}</td>
      <td style="padding: 12px; font-size: 12px; color: var(--text-muted);">${new Date(s.createdAt).toLocaleDateString()}</td>
      <td style="padding: 12px;">${s.customerName}<br><span style="font-size: 11px; color: var(--text-muted);">${s.mobile}</span></td>
      <td style="padding: 12px; font-weight: 600;">${formatCurrency(s.total)}</td>
      <td style="padding: 12px;"><span class="badge badge-success">${s.paymentMode}</span></td>
      <td style="padding: 12px;"><span class="badge ${s.status === 'Void' ? 'badge-danger' : 'badge-success'}">${s.status}</span></td>
      <td style="padding: 12px; display: flex; gap: 6px;">
        <button class="btn print-inv-btn" data-id="${s.id}" style="padding: 4px 8px; font-size: 12px;">Print</button>
        <button class="btn view-inv-btn" data-id="${s.id}" style="padding: 4px 8px; font-size: 12px;">View</button>
      </td>
    </tr>
  `).join("");
}

function bindSalesActions() {
  document.querySelectorAll(".print-inv-btn").forEach(btn => {
    btn.onclick = () => {
      const s = mockSales.find(item => item.id === btn.dataset.id);
      if (s) openInvoicePrintModal(s);
    };
  });
  document.querySelectorAll(".view-inv-btn").forEach(btn => {
    btn.onclick = () => {
      const s = mockSales.find(item => item.id === btn.dataset.id);
      if (s) openInvoicePrintModal(s);
    };
  });
}

function openNewSaleModal() {
  const products = getProducts();
  const customers = getCustomers();
  let saleItems = [];

  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto;";

  function renderModal() {
    const subtotal = saleItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const discount = parseFloat(document.getElementById("sale-discount")?.value || 0);
    const total = Math.max(0, subtotal - discount);

    modal.innerHTML = `
      <div class="card glass" style="max-width: 650px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px;">
        <h3 style="margin-bottom: 16px;">New Sale / POS Billing</h3>
        <form id="sale-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <div style="flex: 2; min-width: 200px;">
              <label style="font-size: 13px; font-weight: 500;">Customer *</label>
              <select id="sale-customer" required style="margin-top: 4px;">
                <option value="">Select Customer...</option>
                <option value="walkin">Walk-in Customer</option>
                ${customers.map(c => `<option value="${c.id}">${c.name} (${c.mobile})</option>`).join("")}
              </select>
            </div>
            <div style="flex: 1; min-width: 140px;">
              <label style="font-size: 13px; font-weight: 500;">Payment Mode</label>
              <select id="sale-mode" style="margin-top: 4px;">
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Due">Due (Credit)</option>
              </select>
            </div>
          </div>

          <!-- Items Table -->
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <label style="font-size: 13px; font-weight: 500;">Sale Items</label>
              <button type="button" class="btn btn-primary" id="add-sale-item" style="padding: 4px 10px; font-size: 11px;">+ Add Product</button>
            </div>
            <div class="card" style="background: var(--surface-2); padding: 10px;">
              <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                  <thead>
                    <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted);">
                      <th style="padding: 6px;">Product</th>
                      <th style="padding: 6px;">Qty</th>
                      <th style="padding: 6px;">Price (₹)</th>
                      <th style="padding: 6px;">Total</th>
                      <th style="padding: 6px;"></th>
                    </tr>
                  </thead>
                  <tbody id="sale-items-tbody">
                    ${saleItems.length === 0 ? '<tr><td colspan="5" style="padding: 12px; text-align: center; color: var(--text-muted);">No items added yet.</td></tr>' :
                      saleItems.map((item, idx) => `
                        <tr>
                          <td style="padding: 6px;">
                            <select class="sale-item-select" data-idx="${idx}" style="font-size: 12px; width: 100%;">
                              ${products.map(p => `<option value="${p.id}" ${p.id === item.productId ? 'selected' : ''}>${p.name} (Stock: ${p.stockQty})</option>`).join("")}
                            </select>
                          </td>
                          <td style="padding: 6px;"><input type="number" class="sale-item-qty" data-idx="${idx}" value="${item.qty}" min="1" style="width: 60px; font-size: 12px;"></td>
                          <td style="padding: 6px;"><input type="number" class="sale-item-price" data-idx="${idx}" value="${item.price}" style="width: 80px; font-size: 12px;"></td>
                          <td style="padding: 6px; font-weight: 600;">${formatCurrency(item.price * item.qty)}</td>
                          <td style="padding: 6px;"><button type="button" class="btn remove-sale-item" data-idx="${idx}" style="padding: 2px 5px; font-size: 10px;">✕</button></td>
                        </tr>
                      `).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 16px; align-items: center; font-size: 14px;">
            <div>Discount (₹): <input type="number" id="sale-discount" value="0" style="width: 90px; margin-left: 6px; display: inline-block;"></div>
            <div><strong>Grand Total: </strong><span id="sale-grand-total" style="color: var(--accent-ink); font-size: 18px; font-weight: 700;">${formatCurrency(total)}</span></div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
            <button type="button" class="btn" id="sale-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Complete Sale & Print</button>
          </div>
        </form>
      </div>
    `;

    bindSaleModalEvents();
  }

  function bindSaleModalEvents() {
    modal.querySelector("#sale-cancel").onclick = () => modal.remove();

    modal.querySelector("#add-sale-item").onclick = () => {
      const p = products[0];
      if (!p) {
        showToast("No products in inventory. Please add products first.", "error");
        return;
      }
      saleItems.push({ productId: p.id, name: p.name, qty: 1, price: p.sellingPrice });
      renderModal();
    };

    modal.querySelectorAll(".sale-item-select").forEach(sel => {
      sel.onchange = (e) => {
        const idx = parseInt(e.target.dataset.idx);
        const p = products.find(prod => prod.id === e.target.value);
        if (p) {
          saleItems[idx].productId = p.id;
          saleItems[idx].name = p.name;
          saleItems[idx].price = p.sellingPrice;
          renderModal();
        }
      };
    });

    modal.querySelectorAll(".sale-item-qty").forEach(inp => {
      inp.oninput = (e) => {
        const idx = parseInt(e.target.dataset.idx);
        saleItems[idx].qty = parseInt(e.target.value) || 1;
      };
    });

    modal.querySelectorAll(".sale-item-price").forEach(inp => {
      inp.oninput = (e) => {
        const idx = parseInt(e.target.dataset.idx);
        saleItems[idx].price = parseFloat(e.target.value) || 0;
      };
    });

    modal.querySelectorAll(".remove-sale-item").forEach(btn => {
      btn.onclick = (e) => {
        const idx = parseInt(e.target.dataset.idx);
        saleItems.splice(idx, 1);
        renderModal();
      };
    });

    const discInput = modal.querySelector("#sale-discount");
    if (discInput) {
      discInput.oninput = () => renderModal();
    }

    modal.querySelector("#sale-form").onsubmit = (e) => {
      e.preventDefault();
      if (saleItems.length === 0) {
        showToast("Please add at least one item to the sale.", "error");
        return;
      }

      const custId = modal.querySelector("#sale-customer").value;
      if (!custId) {
        showToast("Please select a customer.", "error");
        return;
      }

      let customerName = "Walk-in Customer";
      let mobile = "9999999999";
      if (custId !== "walkin") {
        const c = customers.find(item => item.id === custId);
        if (c) {
          customerName = c.name;
          mobile = c.mobile;
          c.totalBusiness = (c.totalBusiness || 0) + (saleItems.reduce((sum, i) => sum + (i.price * i.qty), 0));
        }
      }

      const subtotal = saleItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
      const discount = parseFloat(modal.querySelector("#sale-discount").value) || 0;
      const total = Math.max(0, subtotal - discount);
      const paymentMode = modal.querySelector("#sale-mode").value;

      // Reduce stock & write movements
      saleItems.forEach(item => {
        updateProductStock(item.productId, -item.qty);
        addMovement({
          productId: item.productId,
          productName: item.name,
          type: "sale",
          qty: -item.qty,
          ref: `INV-000${mockSales.length + 1}`,
          by: "Staff / Owner"
        });
      });

      const newSale = {
        id: generateId(),
        invoiceNo: `INV-000${mockSales.length + 1}`,
        customerName,
        mobile,
        items: saleItems,
        subtotal,
        discount,
        total,
        paymentMode,
        received: paymentMode === 'Due' ? 0 : total,
        balance: paymentMode === 'Due' ? total : 0,
        status: "Completed",
        createdAt: new Date().toISOString()
      };

      mockSales.unshift(newSale);
      modal.remove();
      showToast("Sale completed successfully!");
      renderSalesView(document.getElementById("app-view"));
      openInvoicePrintModal(newSale);
    };
  }

  document.body.appendChild(modal);
  renderModal();
}
