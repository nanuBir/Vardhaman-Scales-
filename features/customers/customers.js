// Customers Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, validateMobile, generateId } from "../../core/utils.js";

let mockCustomers = [
  {
    id: "c1",
    name: "Rahul Sharma",
    mobile: "9876543210",
    address: "Market Road, City Center",
    gstin: "27AAAAA0000A1Z5",
    tags: ["VIP", "Regular"],
    notes: "Prefers home delivery",
    openingBalance: 0,
    totalBusiness: 3500,
    totalDue: 0,
    createdAt: new Date().toISOString()
  },
  {
    id: "c2",
    name: "Amit Patel",
    mobile: "9123456789",
    address: "Station Road, North Zone",
    gstin: "",
    tags: ["Retail"],
    notes: "",
    openingBalance: 500,
    totalBusiness: 2800,
    totalDue: 500,
    createdAt: new Date().toISOString()
  }
];

export function getCustomers() { return mockCustomers; }
export function addCustomer(c) {
  const newC = { id: generateId(), openingBalance: 0, totalBusiness: 0, totalDue: 0, createdAt: new Date().toISOString(), ...c };
  mockCustomers.unshift(newC);
  return newC;
}

export function renderCustomersView(containerEl) {
  containerEl.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Customers Management</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Manage customer directory, ledgers, and contact history</p>
      </div>
      <button class="btn btn-primary" id="add-cust-btn">+ Add Customer</button>
    </div>

    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px;">
      <input type="text" id="cust-search" placeholder="Search by name or mobile..." style="flex: 1; font-size: 13px;">
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th>Customer Name</th>
              <th>Mobile</th>
              <th>Address</th>
              <th>Total Business</th>
              <th>Due Balance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="cust-tbody">
            ${renderCustomerRows(mockCustomers)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("cust-search").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = mockCustomers.filter(c => c.name.toLowerCase().includes(q) || c.mobile.includes(q));
    document.getElementById("cust-tbody").innerHTML = renderCustomerRows(filtered);
    bindCustomerActions();
  };

  document.getElementById("add-cust-btn").onclick = () => openCustomerModal();
  bindCustomerActions();
}

function renderCustomerRows(customers) {
  if (customers.length === 0) {
    return `<tr><td colspan="6" style="padding: 18px; text-align: center; color: var(--text-muted);">No customers found.</td></tr>`;
  }
  return customers.map(c => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="font-weight: 600;">${c.name}</td>
      <td>${c.mobile}</td>
      <td style="font-size: 13px; color: var(--text-muted);">${c.address || 'N/A'}</td>
      <td>${formatCurrency(c.totalBusiness || 0)}</td>
      <td><span style="color: ${c.totalDue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">${formatCurrency(c.totalDue || 0)}</span></td>
      <td style="display: flex; gap: 6px; flex-wrap: wrap;">
        <a href="tel:${c.mobile}" class="btn btn-sm">📞 Call</a>
        <a href="https://wa.me/91${c.mobile}" target="_blank" class="btn btn-sm btn-wa">💬 WA</a>
        <button class="btn view-cust-btn" data-id="${c.id}" style="padding: 4px 8px; font-size: 12px;">Profile</button>
      </td>
    </tr>
  `).join("");
}

function bindCustomerActions() {
  document.querySelectorAll(".view-cust-btn").forEach(btn => {
    btn.onclick = () => {
      const c = mockCustomers.find(item => item.id === btn.dataset.id);
      if (c) openCustomerProfileModal(c);
    };
  });
}

function openCustomerModal() {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  
  modal.innerHTML = `
    <div class="modal-card" style="max-width: 500px; width: 100%; ">
      <h3 style="margin-bottom: 16px;">Add New Customer</h3>
      <form id="cust-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-size: 13px; font-weight: 500;">Customer Name *</label>
          <input type="text" id="c-name" required placeholder="Full Name" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Mobile Number (10 digits) *</label>
          <input type="tel" id="c-mobile" required maxlength="10" placeholder="10-digit mobile" style="margin-top: 4px;">
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Address</label>
          <textarea id="c-address" placeholder="Delivery address..." rows="2" style="margin-top: 4px;"></textarea>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Opening Balance Due (₹)</label>
          <input type="number" id="c-balance" value="0" style="margin-top: 4px;">
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="c-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Customer</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#c-cancel").onclick = () => modal.remove();
  modal.querySelector("#cust-form").onsubmit = (e) => {
    e.preventDefault();
    const mobile = document.getElementById("c-mobile").value;
    if (!validateMobile(mobile)) {
      showToast("Please enter a valid 10-digit mobile number.", "error");
      return;
    }

    addCustomer({
      name: document.getElementById("c-name").value,
      mobile,
      address: document.getElementById("c-address").value,
      openingBalance: parseFloat(document.getElementById("c-balance").value) || 0,
      totalDue: parseFloat(document.getElementById("c-balance").value) || 0
    });

    showToast("Customer added successfully!");
    modal.remove();
    renderCustomersView(document.getElementById("app-view"));
  };
}

function openCustomerProfileModal(c) {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  
  modal.innerHTML = `
    <div class="modal-card" style="max-width: 550px; width: 100%; max-height: 90vh; overflow-y: auto; ">
      <div class="page-header">
        <h3 style="color: var(--accent-ink);">${c.name}</h3>
        <span class="badge badge-success">Active Customer</span>
      </div>
      <div style="font-size: 14px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; background: var(--surface-2); padding: 14px; border-radius: var(--radius-sm);">
        <div><strong>Mobile:</strong> ${c.mobile}</div>
        <div><strong>Address:</strong> ${c.address || 'N/A'}</div>
        <div><strong>Total Business:</strong> ${formatCurrency(c.totalBusiness || 0)}</div>
        <div><strong>Total Due Balance:</strong> <span style="color: ${c.totalDue > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 700;">${formatCurrency(c.totalDue || 0)}</span></div>
      </div>
      <div style="display: flex; justify-content: flex-end;">
        <button class="btn btn-primary" id="c-prof-close">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector("#c-prof-close").onclick = () => modal.remove();
}
