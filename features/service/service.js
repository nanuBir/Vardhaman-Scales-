// Service Module (Tickets, Create, List, Detail, Labels)
import { store } from "../../core/state.js";
import { showToast, showConfirm } from "../../core/ui.js";
import { formatCurrency, validateMobile, generateId } from "../../core/utils.js";
import { printThermalLabel } from "../../core/print.js";

// In-memory mock store for tickets until Firestore is fully wired
export let mockTickets = [
  {
    id: "t1",
    serviceNo: "#0001",
    customerName: "Rahul Sharma",
    mobile: "9876543210",
    model: "Samsung Galaxy A54",
    brand: "Samsung",
    problem: "Broken display and touch not working",
    accessories: "Back cover, SIM tray",
    estimateAmount: 3500,
    advancePaid: 500,
    status: "In Repair",
    priority: "Normal",
    engineer: "Lead Engineer",
    trackingToken: "tok_abc123xyz",
    approvalRecorded: false,
    parts: [],
    photos: [],
    createdAt: new Date().toISOString(),
    timeline: [
      { status: "Received", note: "Ticket created", by: "Staff", at: new Date().toISOString() },
      { status: "In Repair", note: "Display replacement started", by: "Engineer", at: new Date().toISOString() }
    ]
  }
];

export function getTickets() {
  return mockTickets;
}

export function updateTicket(id, updates) {
  const t = mockTickets.find(item => item.id === id);
  if (t) {
    Object.assign(t, updates, { updatedAt: new Date().toISOString() });
    return t;
  }
  return null;
}

export function renderServiceView(containerEl) {
  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2>Service Center Tickets</h2>
      <button class="btn btn-primary" id="new-ticket-btn">+ New Service Ticket</button>
    </div>

    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
      <input type="text" id="service-search" placeholder="Search by customer, mobile, service #, model..." style="flex: 1; min-width: 240px;">
      <select id="status-filter" style="width: 180px;">
        <option value="">All Statuses</option>
        <option value="Received">Received</option>
        <option value="In Repair">In Repair</option>
        <option value="Ready">Ready</option>
        <option value="Delivered">Delivered</option>
      </select>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Service #</th>
              <th style="padding: 12px;">Customer</th>
              <th style="padding: 12px;">Device / Model</th>
              <th style="padding: 12px;">Problem</th>
              <th style="padding: 12px;">Estimate</th>
              <th style="padding: 12px;">Status</th>
              <th style="padding: 12px;">Actions</th>
            </tr>
          </thead>
          <tbody id="tickets-tbody">
            ${renderTicketsRows(mockTickets)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Bind new ticket button
  document.getElementById("new-ticket-btn").onclick = () => openNewTicketModal();

  // Bind search & filter
  document.getElementById("service-search").oninput = (e) => filterTickets(e.target.value);
  document.getElementById("status-filter").onchange = (e) => filterTickets(null, e.target.value);
}

function renderTicketsRows(tickets) {
  if (tickets.length === 0) {
    return `<tr><td colspan="7" style="padding: 24px; text-align: center; color: var(--text-muted);">No service tickets found.</td></tr>`;
  }
  return tickets.map(t => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 12px; font-weight: 600; color: var(--accent-ink);">${t.serviceNo}</td>
      <td style="padding: 12px;">${t.customerName}<br><span style="font-size: 12px; color: var(--text-muted);">${t.mobile}</span></td>
      <td style="padding: 12px;">${t.model}</td>
      <td style="padding: 12px;">${t.problem}</td>
      <td style="padding: 12px;">${formatCurrency(t.estimateAmount)}</td>
      <td style="padding: 12px;"><span class="badge badge-${t.status === 'Ready' ? 'success' : t.status === 'In Repair' ? 'warning' : 'danger'}">${t.status}</span></td>
      <td style="padding: 12px;">
        <button class="btn print-label-btn" data-id="${t.id}" style="padding: 4px 8px; font-size: 12px; margin-right: 4px;">Print Label</button>
        <button class="btn view-ticket-btn" data-id="${t.id}" style="padding: 4px 8px; font-size: 12px;">View</button>
      </td>
    </tr>
  `).join("");
}

function filterTickets(searchQuery = "", statusQuery = "") {
  // Simple filter logic for mock data
  const rows = mockTickets.filter(t => {
    const matchesSearch = !searchQuery || 
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.mobile.includes(searchQuery) ||
      t.serviceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.model.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusQuery || t.status === statusQuery;
    return matchesSearch && matchesStatus;
  });
  document.getElementById("tickets-tbody").innerHTML = renderTicketsRows(rows);
  bindTableActions();
}

function bindTableActions() {
  document.querySelectorAll(".print-label-btn").forEach(btn => {
    btn.onclick = () => {
      const ticket = mockTickets.find(t => t.id === btn.dataset.id);
      if (ticket) printThermalLabel(ticket);
    };
  });
  document.querySelectorAll(".view-ticket-btn").forEach(btn => {
    btn.onclick = () => {
      const ticket = mockTickets.find(t => t.id === btn.dataset.id);
      if (ticket) openTicketDetailModal(ticket);
    };
  });
}

function openNewTicketModal() {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto;";
  modal.innerHTML = `
    <div class="card glass" style="max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto;">
      <h3>Create Service Ticket</h3>
      <form id="new-ticket-form" style="display: flex; flex-direction: column; gap: 14px; margin-top: 16px;">
        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Customer Name *</label>
            <input type="text" id="t-customer" required placeholder="Full Name">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Mobile Number *</label>
            <input type="tel" id="t-mobile" required placeholder="10-digit mobile" maxlength="10">
          </div>
        </div>
        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Product / Model Name *</label>
            <input type="text" id="t-model" required placeholder="e.g. iPhone 13 / Mi TV">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Brand</label>
            <input type="text" id="t-brand" placeholder="e.g. Apple / Xiaomi">
          </div>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Problem Description *</label>
          <textarea id="t-problem" required placeholder="Describe issue..." rows="2"></textarea>
        </div>
        <div style="display: flex; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Estimated Amount (₹) *</label>
            <input type="number" id="t-estimate" required placeholder="0">
          </div>
          <div style="flex: 1;">
            <label style="font-size: 13px; font-weight: 500;">Advance Paid (₹)</label>
            <input type="number" id="t-advance" placeholder="0" value="0">
          </div>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button type="button" class="btn" id="modal-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save & Print Label</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector("#modal-cancel").onclick = () => modal.remove();
  modal.querySelector("#new-ticket-form").onsubmit = (e) => {
    e.preventDefault();
    const mobile = document.getElementById("t-mobile").value;
    if (!validateMobile(mobile)) {
      showToast("Please enter a valid 10-digit mobile number.", "error");
      return;
    }

    const newTicket = {
      id: generateId(),
      serviceNo: `#00${mockTickets.length + 1}`,
      customerName: document.getElementById("t-customer").value,
      mobile,
      model: document.getElementById("t-model").value,
      brand: document.getElementById("t-brand").value,
      problem: document.getElementById("t-problem").value,
      accessories: "None",
      estimateAmount: parseFloat(document.getElementById("t-estimate").value) || 0,
      advancePaid: parseFloat(document.getElementById("t-advance").value) || 0,
      status: "Received",
      priority: "Normal",
      engineer: "Unassigned",
      trackingToken: generateId(16),
      createdAt: new Date().toISOString(),
      timeline: [{ status: "Received", note: "Ticket created", by: "Staff", at: new Date().toISOString() }]
    };

    mockTickets.unshift(newTicket);
    modal.remove();
    showToast("Service ticket created successfully!");
    renderServiceView(document.getElementById("app-view"));
    printThermalLabel(newTicket);
  };
}

function openTicketDetailModal(ticket) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  modal.innerHTML = `
    <div class="card glass" style="max-width: 550px; width: 100%; max-height: 90vh; overflow-y: auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3>Ticket ${ticket.serviceNo}</h3>
        <span class="badge badge-warning">${ticket.status}</span>
      </div>
      <div style="font-size: 14px; display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
        <div><strong>Customer:</strong> ${ticket.customerName} (${ticket.mobile})</div>
        <div><strong>Device:</strong> ${ticket.brand} ${ticket.model}</div>
        <div><strong>Problem:</strong> ${ticket.problem}</div>
        <div><strong>Estimate:</strong> ${formatCurrency(ticket.estimateAmount)} (Advance: ${formatCurrency(ticket.advancePaid)})</div>
        <div><strong>Public Tracking URL:</strong> <a href="#/t/${ticket.trackingToken}" target="_blank">#/t/${ticket.trackingToken}</a></div>
      </div>
      <h4 style="margin-bottom: 8px; font-size: 14px;">Timeline</h4>
      <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; font-size: 13px;">
        ${ticket.timeline.map(item => `<div>• <strong>${item.status}</strong>: ${item.note} <span style="color:var(--text-muted); font-size:11px;">(${new Date(item.at).toLocaleTimeString()})</span></div>`).join("")}
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px;">
        <button class="btn" id="close-modal">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector("#close-modal").onclick = () => modal.remove();
}

// Bind initial table actions
setTimeout(() => bindTableActions(), 100);
