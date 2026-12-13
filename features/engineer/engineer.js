// Engineer Dashboard & Ticket View Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency, generateId } from "../../core/utils.js";
import { getTickets, updateTicket } from "../service/service.js";
import { BarcodeScanner } from "../../core/scanner.js";

let activeScanner = null;

export function renderEngineerDashboard(containerEl) {
  const state = store.getState();
  const tickets = getTickets();

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 style="font-size: 20px; font-weight: 600;">Engineer Workspace</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Assigned repairs & diagnostics</p>
      </div>
      <button class="btn btn-primary" id="eng-scan-btn" style="display: flex; align-items: center; gap: 8px;">
        📷 Scan QR / Barcode
      </button>
    </div>

    <!-- Stat Boxes (Swipe-style) -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 24px;">
      <div class="card stat-box" data-filter="assigned" style="cursor: pointer; padding: 16px; text-align: center;">
        <div style="font-size: 22px; font-weight: 700; color: var(--accent-ink);" id="stat-assigned">0</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Assigned to Me</div>
      </div>
      <div class="card stat-box" data-filter="open" style="cursor: pointer; padding: 16px; text-align: center;">
        <div style="font-size: 22px; font-weight: 700; color: var(--warning);" id="stat-open">0</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Open</div>
      </div>
      <div class="card stat-box" data-filter="parts" style="cursor: pointer; padding: 16px; text-align: center;">
        <div style="font-size: 22px; font-weight: 700; color: var(--danger);" id="stat-parts">0</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Waiting for Parts</div>
      </div>
      <div class="card stat-box" data-filter="ready" style="cursor: pointer; padding: 16px; text-align: center;">
        <div style="font-size: 22px; font-weight: 700; color: var(--success);" id="stat-ready">0</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Ready</div>
      </div>
    </div>

    <!-- Search & Filters -->
    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
      <input type="text" id="eng-search" placeholder="Search by service # or model..." style="flex: 1; min-width: 220px; font-size: 13px;">
      <div style="display: flex; gap: 6px; flex-wrap: wrap;" id="eng-tabs">
        <button class="btn btn-primary eng-tab" data-tab="all">All</button>
        <button class="btn eng-tab" data-tab="In Repair">In Repair</button>
        <button class="btn eng-tab" data-tab="Waiting for Parts">Parts</button>
        <button class="btn eng-tab" data-tab="Ready">Ready</button>
      </div>
    </div>

    <!-- Ticket Cards List -->
    <div id="eng-ticket-list" style="display: flex; flex-direction: column; gap: 12px;">
      ${renderEngineerTicketCards(tickets, "all", "")}
    </div>
  `;

  if (window.lucide) lucide.createIcons();

  updateStats(tickets);

  document.getElementById("eng-scan-btn").onclick = () => {
    if (activeScanner) activeScanner.destroy();
    activeScanner = new BarcodeScanner((scannedValue) => {
      handleScannedCode(scannedValue);
    });
    activeScanner.startCameraScan();
  };

  document.getElementById("eng-search").oninput = (e) => {
    const query = e.target.value;
    const activeTab = document.querySelector(".eng-tab.btn-primary")?.dataset.tab || "all";
    document.getElementById("eng-ticket-list").innerHTML = renderEngineerTicketCards(tickets, activeTab, query);
    bindEngineerTicketActions();
  };

  document.querySelectorAll(".eng-tab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".eng-tab").forEach(b => { b.classList.remove("btn-primary"); b.classList.add("btn"); });
      btn.classList.add("btn-primary");
      const tab = btn.dataset.tab;
      const query = document.getElementById("eng-search").value;
      document.getElementById("eng-ticket-list").innerHTML = renderEngineerTicketCards(tickets, tab, query);
      bindEngineerTicketActions();
    };
  });

  document.querySelectorAll(".stat-box").forEach(box => {
    box.onclick = () => {
      const f = box.dataset.filter;
      let targetTab = "all";
      if (f === "open") targetTab = "In Repair";
      if (f === "parts") targetTab = "Waiting for Parts";
      if (f === "ready") targetTab = "Ready";
      document.querySelectorAll(".eng-tab").forEach(b => {
        if (b.dataset.tab === targetTab) {
          b.click();
        }
      });
    };
  });

  bindEngineerTicketActions();
}

function updateStats(tickets) {
  const assigned = tickets.filter(t => t.engineer && t.engineer !== "Unassigned").length;
  const openCount = tickets.filter(t => t.status === "In Repair" || t.status === "Diagnosing").length;
  const partsCount = tickets.filter(t => t.status === "Waiting for Parts").length;
  const readyCount = tickets.filter(t => t.status === "Ready").length;

  const elA = document.getElementById("stat-assigned");
  const elO = document.getElementById("stat-open");
  const elP = document.getElementById("stat-parts");
  const elR = document.getElementById("stat-ready");

  if (elA) elA.textContent = assigned;
  if (elO) elO.textContent = openCount;
  if (elP) elP.textContent = partsCount;
  if (elR) elR.textContent = readyCount;
}

function renderEngineerTicketCards(tickets, tab, searchQuery) {
  const filtered = tickets.filter(t => {
    const matchesTab = tab === "all" || t.status === tab;
    const matchesSearch = !searchQuery || 
      t.serviceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (filtered.length === 0) {
    return `<div class="card" style="padding: 32px; text-align: center; color: var(--text-muted);">No service tickets match your filter.</div>`;
  }

  return filtered.map(t => {
    const firstName = t.customerName.split(" ")[0];
    const createdDate = new Date(t.createdAt);
    const ageDays = Math.floor((Date.now() - createdDate) / (1000 * 60 * 60 * 24));
    const isOverdue = ageDays > 5 && t.status !== "Ready" && t.status !== "Delivered";

    return `
      <div class="card" style="display: flex; justify-content: space-between; align-items: center; padding: 16px; gap: 12px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 220px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <strong style="color: var(--accent-ink); font-size: 15px;">${t.serviceNo}</strong>
            <span class="badge badge-${t.status === 'Ready' ? 'success' : t.status === 'Waiting for Parts' ? 'danger' : 'warning'}">${t.status}</span>
            ${isOverdue ? `<span class="badge badge-danger">Overdue (${ageDays}d)</span>` : `<span style="font-size: 11px; color: var(--text-muted);">${ageDays} days old</span>`}
          </div>
          <div style="font-weight: 500; font-size: 14px;">${t.model} (${t.brand || "Device"})</div>
          <div style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">Customer: ${firstName} • Problem: ${t.problem}</div>
        </div>
        <div>
          <button class="btn btn-primary eng-update-btn" data-id="${t.id}" style="padding: 8px 16px; font-size: 13px;">Update Ticket</button>
        </div>
      </div>
    `;
  }).join("");
}

function bindEngineerTicketActions() {
  document.querySelectorAll(".eng-update-btn").forEach(btn => {
    btn.onclick = () => {
      const tickets = getTickets();
      const ticket = tickets.find(t => t.id === btn.dataset.id);
      if (ticket) openEngineerTicketModal(ticket);
    };
  });
}

function handleScannedCode(code) {
  const tickets = getTickets();
  let ticket = null;

  if (code.includes("#/t/")) {
    const token = code.split("#/t/")[1];
    ticket = tickets.find(t => t.trackingToken === token);
  } else {
    ticket = tickets.find(t => t.trackingToken === code || t.serviceNo.toLowerCase() === code.toLowerCase() || t.id === code);
  }

  if (ticket) {
    showToast(`Found ticket ${ticket.serviceNo}`);
    openEngineerTicketModal(ticket);
  } else {
    showToast(`Scanned: "${code}". No matching ticket found.`, "error");
  }
}

function openEngineerTicketModal(ticket) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  let partsList = ticket.parts || [];
  let photosList = ticket.photos || [];

  function renderModalContent() {
    const partsTotal = partsList.reduce((sum, p) => sum + (p.price * p.qty), 0);
    const finalAmount = (ticket.estimateAmount || 0) + partsTotal;

    modal.innerHTML = `
      <div class="card glass" style="max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <div>
            <h3 style="font-size: 18px; color: var(--accent-ink);">Ticket ${ticket.serviceNo}</h3>
            <span style="font-size: 12px; color: var(--text-muted);">${ticket.brand} ${ticket.model} • Customer: ${ticket.customerName.split(" ")[0]}</span>
          </div>
          <span class="badge badge-${ticket.status === 'Ready' ? 'success' : 'warning'}">${ticket.status}</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="background: var(--surface-2); padding: 12px; border-radius: var(--radius-sm); font-size: 13px;">
            <div><strong>Problem:</strong> ${ticket.problem}</div>
            <div><strong>Accessories:</strong> ${ticket.accessories || "None"}</div>
            <div><strong>Estimate:</strong> ${formatCurrency(ticket.estimateAmount)} | <strong>Final Amount:</strong> ${formatCurrency(finalAmount)}</div>
            <div><strong>Approval Status:</strong> ${ticket.approvalRecorded ? '<span style="color:var(--success)">Approved by Customer</span>' : '<span style="color:var(--warning)">Pending Approval</span>'}</div>
          </div>

          <!-- Status Change -->
          <div>
            <label style="font-size: 13px; font-weight: 500;">Update Status</label>
            <select id="eng-new-status" style="margin-top: 4px;">
              <option value="In Repair" ${ticket.status === 'In Repair' ? 'selected' : ''}>In Repair</option>
              <option value="Waiting for Parts" ${ticket.status === 'Waiting for Parts' ? 'selected' : ''}>Waiting for Parts</option>
              <option value="Waiting for Customer Approval" ${ticket.status === 'Waiting for Customer Approval' ? 'selected' : ''}>Waiting for Customer Approval</option>
              <option value="Ready" ${ticket.status === 'Ready' ? 'selected' : ''}>Ready for Pickup</option>
            </select>
          </div>

          <!-- Diagnosis / Repair Notes -->
          <div>
            <label style="font-size: 13px; font-weight: 500;">Diagnosis & Repair Notes</label>
            <textarea id="eng-diag-notes" placeholder="Enter diagnosis or repair details..." rows="2" style="margin-top: 4px;">${ticket.latestNote || ""}</textarea>
          </div>

          <!-- Parts & Charges Line Items -->
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <label style="font-size: 13px; font-weight: 500;">Parts / Charges Used</label>
              <button type="button" class="btn" id="add-part-btn" style="padding: 2px 8px; font-size: 11px;">+ Add Part</button>
            </div>
            <div id="parts-container" style="display: flex; flex-direction: column; gap: 6px;">
              ${partsList.length === 0 ? '<div style="font-size: 12px; color: var(--text-muted);">No extra parts added yet.</div>' : 
                partsList.map((p, idx) => `
                  <div style="display: flex; justify-content: space-between; align-items: center; background: var(--surface-2); padding: 6px 10px; border-radius: 4px; font-size: 12px;">
                    <span>${p.name} (Qty: ${p.qty})</span>
                    <span>${formatCurrency(p.price * p.qty)} <button type="button" class="btn remove-part" data-idx="${idx}" style="padding: 1px 4px; margin-left: 6px; font-size: 10px;">✕</button></span>
                  </div>
                `).join("")}
            </div>
          </div>

          <!-- Photos (up to 3) -->
          <div>
            <label style="font-size: 13px; font-weight: 500;">Repair Photos (Max 3)</label>
            <div style="display: flex; gap: 8px; margin-top: 6px; align-items: center;">
              <input type="file" id="photo-file-input" accept="image/*" style="font-size: 12px;">
              <span style="font-size: 11px; color: var(--text-muted);">(${photosList.length}/3 attached)</span>
            </div>
            <div style="display: flex; gap: 6px; margin-top: 8px;" id="photos-preview">
              ${photosList.map((url, i) => `<div style="width: 50px; height: 50px; background: #ddd; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px;">Photo ${i+1}</div>`).join("")}
            </div>
          </div>

          <!-- Timeline -->
          <div>
            <h4 style="font-size: 13px; font-weight: 600; margin-bottom: 4px;">Timeline</h4>
            <div style="max-height: 100px; overflow-y: auto; font-size: 12px; background: var(--surface-2); padding: 8px; border-radius: var(--radius-sm);">
              ${(ticket.timeline || []).map(item => `<div>• <strong>${item.status}</strong>: ${item.note} <span style="color:var(--text-muted);">(${new Date(item.at).toLocaleTimeString()})</span></div>`).join("")}
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px;">
            <button type="button" class="btn" id="modal-close-btn">Cancel</button>
            <button type="button" class="btn" id="request-approval-btn" style="background: var(--info); color: #fff;">Request Approval</button>
            <button type="button" class="btn btn-primary" id="modal-save-btn">Save Changes</button>
          </div>
        </div>
      </div>
    `;

    bindModalEvents();
  }

  function bindModalEvents() {
    modal.querySelector("#modal-close-btn").onclick = () => modal.remove();

    modal.querySelector("#add-part-btn").onclick = () => {
      const name = prompt("Enter part/service name:");
      const price = parseFloat(prompt("Enter price (₹):") || "0");
      const qty = parseInt(prompt("Enter quantity:", "1") || "1");
      if (name && price > 0) {
        partsList.push({ name, price, qty });
        renderModalContent();
      }
    };

    modal.querySelectorAll(".remove-part").forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.idx);
        partsList.splice(idx, 1);
        renderModalContent();
      };
    });

    const fileInput = modal.querySelector("#photo-file-input");
    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file && photosList.length < 3) {
          photosList.push(URL.createObjectURL(file));
          renderModalContent();
          showToast("Photo attached successfully!");
        } else if (photosList.length >= 3) {
          showToast("Maximum 3 photos allowed.", "error");
        }
      };
    }

    modal.querySelector("#request-approval-btn").onclick = () => {
      ticket.status = "Waiting for Customer Approval";
      const partsTotal = partsList.reduce((sum, p) => sum + (p.price * p.qty), 0);
      ticket.estimateAmount = (ticket.estimateAmount || 0) + partsTotal;
      if (!ticket.timeline) ticket.timeline = [];
      ticket.timeline.unshift({
        status: "Waiting for Customer Approval",
        note: `Approval requested. Final amount: ₹${ticket.estimateAmount}`,
        by: "Engineer",
        at: new Date().toISOString()
      });
      updateTicket(ticket.id, ticket);
      showToast("Customer approval requested successfully!");
      modal.remove();
      renderEngineerDashboard(document.getElementById("app-view"));
    };

    modal.querySelector("#modal-save-btn").onclick = () => {
      const newStatus = modal.querySelector("#eng-new-status").value;
      const note = modal.querySelector("#eng-diag-notes").value || "Repair update";

      if (newStatus === "Ready" && !ticket.approvalRecorded && ticket.estimateAmount > 2000) {
        showToast("Cannot mark Ready: Customer approval not yet recorded by staff/owner.", "error");
        return;
      }

      ticket.status = newStatus;
      ticket.latestNote = note;
      ticket.parts = partsList;
      ticket.photos = photosList;

      if (!ticket.timeline) ticket.timeline = [];
      ticket.timeline.unshift({
        status: newStatus,
        note,
        by: "Engineer",
        at: new Date().toISOString()
      });

      updateTicket(ticket.id, ticket);
      modal.remove();
      showToast("Ticket updated successfully!");
      renderEngineerDashboard(document.getElementById("app-view"));
    };
  }

  document.body.appendChild(modal);
  renderModalContent();
}
