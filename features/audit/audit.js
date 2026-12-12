// Audit Log Viewer Module
import { store } from "../../core/state.js";

let mockAuditLogs = [
  { id: "a1", user: "owner@vardhaman.local", action: "UPDATE", recordType: "Product", details: "Changed selling price of Table Scale to ₹3,800", at: new Date().toISOString() }
];

export function renderAuditView(containerEl) {
  const state = store.getState();
  if (state.role !== "owner") {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Only shop owners can view audit logs.</p></div>`;
    return;
  }

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600;">System Audit Logs</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Security & operational change trail across users, prices, and records</p>
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th style="padding: 12px;">Timestamp</th>
              <th style="padding: 12px;">User</th>
              <th style="padding: 12px;">Action</th>
              <th style="padding: 12px;">Record Type</th>
              <th style="padding: 12px;">Details</th>
            </tr>
          </thead>
          <tbody>
            ${mockAuditLogs.map(a => `
              <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 12px; font-size: 12px; color: var(--text-muted);">${new Date(a.at).toLocaleString()}</td>
                <td style="padding: 12px; font-weight: 500;">${a.user}</td>
                <td style="padding: 12px;"><span class="badge badge-success">${a.action}</span></td>
                <td style="padding: 12px;">${a.recordType}</td>
                <td style="padding: 12px; font-size: 13px;">${a.details}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
