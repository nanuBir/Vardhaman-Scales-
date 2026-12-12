// Engineer Dashboard Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency } from "../../core/utils.js";

export function renderEngineerDashboard(containerEl) {
  const state = store.getState();
  
  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2>Engineer Repair Workspace</h2>
      <button class="btn btn-primary" id="scan-qr-btn">📷 Scan QR Code</button>
    </div>

    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px;">
      <button class="btn btn-primary tab-btn" data-tab="assigned">Assigned to Me</button>
      <button class="btn tab-btn" data-tab="open">Open Tickets</button>
      <button class="btn tab-btn" data-tab="ready">Ready for Pickup</button>
    </div>

    <div class="card" id="engineer-tickets-list">
      <div style="padding: 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong>#0001 — Samsung Galaxy A54</strong><br>
          <span style="font-size: 13px; color: var(--text-muted);">Problem: Broken display and touch not working</span>
        </div>
        <div>
          <span class="badge badge-warning">In Repair</span>
          <button class="btn btn-primary" id="open-ticket-action" style="padding: 6px 12px; font-size: 13px; margin-left: 10px;">Update</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("scan-qr-btn").onclick = () => {
    const token = prompt("Scan or enter ticket tracking token / service #:");
    if (token) {
      showToast(`Loaded ticket for ${token}`);
    }
  };

  document.getElementById("open-ticket-action").onclick = () => {
    openEngineerTicketModal();
  };
}

function openEngineerTicketModal() {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  modal.innerHTML = `
    <div class="card glass" style="max-width: 500px; width: 100%;">
      <h3>Update Service (#0001)</h3>
      <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 16px;">
        <div>
          <label style="font-size: 13px; font-weight: 500;">Status</label>
          <select id="eng-status">
            <option value="In Repair" selected>In Repair</option>
            <option value="Waiting for Parts">Waiting for Parts</option>
            <option value="Ready">Ready</option>
          </select>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Diagnosis / Repair Notes</label>
          <textarea id="eng-notes" placeholder="Add repair notes..." rows="3">Display replaced and tested successfully.</textarea>
        </div>
        <div>
          <label style="font-size: 13px; font-weight: 500;">Add Parts / Charges (₹)</label>
          <input type="number" id="eng-parts-cost" placeholder="Additional parts cost" value="0">
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
          <button class="btn" id="eng-cancel">Cancel</button>
          <button class="btn btn-primary" id="eng-save">Save Updates</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector("#eng-cancel").onclick = () => modal.remove();
  modal.querySelector("#eng-save").onclick = () => {
    modal.remove();
    showToast("Ticket updated successfully!");
  };
}
