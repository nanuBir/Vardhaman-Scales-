// Parcels & Dispatch Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getCustomers } from "../customers/customers.js";

let mockParcels = [
  {
    id: "par1",
    lrNo: "LR-882910",
    partner: "Porter",
    customerName: "Rahul Sharma",
    mobile: "9876543210",
    address: "Market Road, City Center",
    city: "Mumbai",
    pincode: "400001",
    status: "In Transit",
    freight: 250,
    codAmount: 0,
    expectedDate: new Date(Date.now() + 86400000*2).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    timeline: [
      { status: "Booked", note: "Parcel picked up by Porter", by: "Staff", at: new Date().toISOString() },
      { status: "In Transit", note: "Dispatched from hub", by: "System", at: new Date().toISOString() }
    ]
  }
];

export function getParcels() { return mockParcels; }

export function renderParcelsView(containerEl) {
  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Parcels & Dispatch</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Manage outbound shipments, logistics partners, and LR tracking</p>
      </div>
      <button class="btn btn-primary" id="new-parcel-btn">+ Book New Parcel</button>
    </div>

    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
      <input type="text" id="parcel-search" placeholder="Search by LR no, customer, city..." style="flex: 1; min-width: 220px; font-size: 13px;">
      <select id="parcel-status-filter" style="width: 160px;">
        <option value="">All Statuses</option>
        <option value="Booked">Booked</option>
        <option value="In Transit">In Transit</option>
        <option value="Out for Delivery">Out for Delivery</option>
        <option value="Delivered">Delivered</option>
        <option value="RTO">RTO</option>
      </select>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">LR / Tracking #</th>
              <th style="padding: 12px;">Partner</th>
              <th style="padding: 12px;">Customer / City</th>
              <th style="padding: 12px;">Freight / COD</th>
              <th style="padding: 12px;">Status</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="parcels-tbody">
            ${renderParcelRows(mockParcels)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("new-parcel-btn").onclick = () => openNewParcelModal();
  document.getElementById("parcel-search").oninput = (e) => filterParcels();
  document.getElementById("parcel-status-filter").onchange = (e) => filterParcels();

  bindParcelActions();
}

function filterParcels() {
  const query = document.getElementById("parcel-search").value.toLowerCase();
  const statusFilter = document.getElementById("parcel-status-filter").value;

  const filtered = mockParcels.filter(p => {
    const matchesQuery = !query || p.lrNo.toLowerCase().includes(query) || p.customerName.toLowerCase().includes(query) || p.city.toLowerCase().includes(query);
    const matchesStatus = !statusFilter || p.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  document.getElementById("parcels-tbody").innerHTML = renderParcelRows(filtered);
  bindParcelActions();
}

function renderParcelRows(parcels) {
  if (parcels.length === 0) {
    return `<tr><td colspan="6" style="padding: 24px; text-align: center; color: var(--text-muted);">No parcels found.</td></tr>`;
  }
  return parcels.map(p => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 12px; font-weight: 600; color: var(--accent-ink);">${p.lrNo}</td>
      <td style="padding: 12px;"><span class="badge badge-success">${p.partner}</span></td>
      <td style="padding: 12px;">${p.customerName} (${p.city})<br><span style="font-size: 11px; color: var(--text-muted);">${p.mobile}</span></td>
      <td style="padding: 12px;">Freight: ${formatCurrency(p.freight)}<br>${p.codAmount > 0 ? 'COD: ' + formatCurrency(p.codAmount) : 'Paid'}</td>
      <td style="padding: 12px;"><span class="badge ${p.status === 'Delivered' ? 'badge-success' : p.status === 'RTO' ? 'badge-danger' : 'badge-warning'}">${p.status}</span></td>
      <td style="padding: 12px; display: flex; gap: 6px;">
        <button class="btn view-parcel-btn" data-id="${p.id}" style="padding: 4px 8px; font-size: 12px;">View</button>
      </td>
    </tr>
  `).join("");
}

function bindParcelActions() {
  document.querySelectorAll(".view-parcel-btn").forEach(btn => {
    btn.onclick = () => {
      const p = mockParcels.find(item => item.id === btn.dataset.id);
      if (p) openParcelDetailModal(p);
    };
  });
}

function openNewParcelModal() {
  const customers = getCustomers();
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px;">
      <h3 style="margin-bottom: 16px;">Book Outbound Parcel</h3>
      <form id="parcel-form" style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <div style="flex: 2; min-width: 200px;">
            <label style="font-size: 13px; font-weight: 500;">Customer *</label>
            <select id="par-customer" required style="margin-top: 4px;">
              <option value="">Select Customer...</option>
              ${customers.map(c => `<option value="${c.name}|${c.mobile}|${c.address}">${c.name} (${c.mobile})</option>`).join("")}
            </select>
          </div>
          <div style="flex: 1; min-width: 140px;">
            <label style="font-size: 13px; font-weight: 500;">Logistics Partner *</label>
            <select id="par-partner" required style="margin-top: 4px;">
              <option value="Porter">Porter</option>
              <option value="Delhivery">Delhivery</option>
              <option value="DTDC">DTDC</option>
              <option value="India Post">India Post</option>
              <option value="Blue Dart">Blue Dart</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
        </div>

        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 180px;">
            <label style="font-size: 13px; font-weight: 500;">LR / Tracking # *</label>
            <input type="text" id="par-lr" required value="LR-${Math.floor(100000+Math.random()*900000)}" style="margin-top: 4px;">
          </div>
          <div style="flex: 1; min-width: 160px;">
            <label style="font-size: 13px; font-weight: 500;">City *</label>
            <input type="text" id="par-city" required placeholder="Destination City" style="margin-top: 4px;">
          </div>
        </div>

        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Freight Charge (₹)</label>
            <input type="number" id="par-freight" value="250" style="margin-top: 4px;">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">COD Amount (₹)</label>
            <input type="number" id="par-cod" value="0" style="margin-top: 4px;">
          </div>
        </div>

        <div>
          <label style="font-size: 13px; font-weight: 500;">Delivery Address *</label>
          <textarea id="par-address" required placeholder="Full address..." rows="2" style="margin-top: 4px;"></textarea>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="par-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Book Parcel</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#par-customer").onchange = (e) => {
    if (e.target.value) {
      const [name, mobile, address] = e.target.value.split("|");
      modal.querySelector("#par-address").value = address || "";
    }
  };

  modal.querySelector("#par-cancel").onclick = () => modal.remove();
  modal.querySelector("#parcel-form").onsubmit = (e) => {
    e.preventDefault();
    const custVal = modal.querySelector("#par-customer").value;
    const [customerName, mobile] = custVal.split("|");

    const newParcel = {
      id: generateId(),
      lrNo: modal.querySelector("#par-lr").value,
      partner: modal.querySelector("#par-partner").value,
      customerName,
      mobile: mobile || "9999999999",
      address: modal.querySelector("#par-address").value,
      city: modal.querySelector("#par-city").value,
      pincode: "400001",
      status: "Booked",
      freight: parseFloat(modal.querySelector("#par-freight").value) || 0,
      codAmount: parseFloat(modal.querySelector("#par-cod").value) || 0,
      createdAt: new Date().toISOString(),
      timeline: [
        { status: "Booked", note: "Parcel booked successfully", by: "Staff", at: new Date().toISOString() }
      ]
    };

    mockParcels.unshift(newParcel);
    modal.remove();
    showToast("Parcel booked successfully!");
    renderParcelsView(document.getElementById("app-view"));
  };
}

function openParcelDetailModal(p) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 520px; width: 100%; padding: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="color: var(--accent-ink);">Parcel ${p.lrNo}</h3>
        <span class="badge badge-success">${p.status}</span>
      </div>
      <div style="font-size: 13px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; background: var(--surface-2); padding: 14px; border-radius: var(--radius-sm);">
        <div><strong>Partner:</strong> ${p.partner}</div>
        <div><strong>Customer:</strong> ${p.customerName} (${p.mobile})</div>
        <div><strong>Destination:</strong> ${p.city} - ${p.address}</div>
        <div><strong>Freight:</strong> ${formatCurrency(p.freight)} | <strong>COD:</strong> ${formatCurrency(p.codAmount)}</div>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px;">
        <a href="https://wa.me/91${p.mobile}?text=Your%20parcel%20lr%20is%20${p.lrNo}%20via%20${p.partner}" target="_blank" class="btn" style="background: #25D366; color: #fff;">WhatsApp</a>
        <button class="btn btn-primary" id="par-close">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector("#par-close").onclick = () => modal.remove();
}
