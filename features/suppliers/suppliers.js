// Suppliers Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, validateMobile, generateId } from "../../core/utils.js";

let mockSuppliersList = [
  {
    id: "s1",
    name: "Vardhaman Weighing Tech Mfg",
    contactPerson: "Mr. Ramesh Vardhaman",
    mobile: "9876543210",
    address: "Industrial Area, Phase 2",
    payableBalance: 12500,
    createdAt: new Date().toISOString()
  },
  {
    id: "s2",
    name: "Apex Scales Importers",
    contactPerson: "Mr. Suresh Apex",
    mobile: "9123456789",
    address: "Commercial Market",
    payableBalance: 0,
    createdAt: new Date().toISOString()
  }
];

export function getSuppliersList() { return mockSuppliersList; }

export function renderSuppliersView(containerEl) {
  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Suppliers Management</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Manage supplier accounts, payables, and purchase ledgers</p>
      </div>
      <button class="btn btn-primary" id="add-sup-btn">+ Add Supplier</button>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Supplier Name</th>
              <th style="padding: 12px;">Contact Person</th>
              <th style="padding: 12px;">Mobile</th>
              <th style="padding: 12px;">Payable Balance</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="sup-tbody">
            ${renderSupplierRows(mockSuppliersList)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("add-sup-btn").onclick = () => openSupplierModal();
  bindSupplierActions();
}

function renderSupplierRows(suppliers) {
  if (suppliers.length === 0) {
    return `<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No suppliers found.</td></tr>`;
  }
  return suppliers.map(s => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 12px; font-weight: 600;">${s.name}</td>
      <td style="padding: 12px;">${s.contactPerson || 'N/A'}</td>
      <td style="padding: 12px;">${s.mobile}</td>
      <td style="padding: 12px;"><span style="color: ${s.payableBalance > 0 ? 'var(--warning)' : 'var(--success)'}; font-weight: 600;">${formatCurrency(s.payableBalance || 0)}</span></td>
      <td style="padding: 12px;">
        <button class="btn view-sup-btn" data-id="${s.id}" style="padding: 4px 8px; font-size: 12px;">Profile</button>
      </td>
    </tr>
  `).join("");
}

function bindSupplierActions() {
  document.querySelectorAll(".view-sup-btn").forEach(btn => {
    btn.onclick = () => {
      const s = mockSuppliersList.find(item => item.id === btn.dataset.id);
      if (s) openSupplierProfileModal(s);
    };
  });
}

function openSupplierModal() {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 500px; width: 100%; padding: 24px;">
      <h3 style="margin-bottom: 16px;">Add New Supplier</h3>
      <form id="sup-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-size: 13px; font-weight: 500;">Supplier Name *</label>
          <input type="text" id="s-name" required placeholder="Company / Firm Name" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Contact Person</label>
          <input type="text" id="s-contact" placeholder="Contact Person Name" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Mobile Number *</label>
          <input type="tel" id="s-mobile" required maxlength="10" placeholder="10-digit mobile" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Payable Opening Balance (₹)</label>
          <input type="number" id="s-balance" value="0" style="margin-top: 4px;">
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="s-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Supplier</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#s-cancel").onclick = () => modal.remove();
  modal.querySelector("#sup-form").onsubmit = (e) => {
    e.preventDefault();
    const mobile = document.getElementById("s-mobile").value;
    if (!validateMobile(mobile)) {
      showToast("Please enter a valid 10-digit mobile number.", "error");
      return;
    }

    mockSuppliersList.unshift({
      id: generateId(),
      name: document.getElementById("s-name").value,
      contactPerson: document.getElementById("s-contact").value,
      mobile,
      payableBalance: parseFloat(document.getElementById("s-balance").value) || 0,
      createdAt: new Date().toISOString()
    });

    showToast("Supplier added successfully!");
    modal.remove();
    renderSuppliersView(document.getElementById("app-view"));
  };
}

function openSupplierProfileModal(s) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 550px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="color: var(--accent-ink);">${s.name}</h3>
        <span class="badge badge-warning">Supplier</span>
      </div>
      <div style="font-size: 14px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; background: var(--surface-2); padding: 14px; border-radius: var(--radius-sm);">
        <div><strong>Contact Person:</strong> ${s.contactPerson || 'N/A'}</div>
        <div><strong>Mobile:</strong> ${s.mobile}</div>
        <div><strong>Payable Balance:</strong> <span style="color: var(--warning); font-weight: 700;">${formatCurrency(s.payableBalance || 0)}</span></div>
      </div>
      <div style="display: flex; justify-content: flex-end;">
        <button class="btn btn-primary" id="s-prof-close">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector("#s-prof-close").onclick = () => modal.remove();
}
