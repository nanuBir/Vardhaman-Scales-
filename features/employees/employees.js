// Employees Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";

export function renderEmployeesView(containerEl) {
  const state = store.getState();
  if (state.role !== "owner") {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Only shop owners can manage employees.</p></div>`;
    return;
  }

  containerEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2>Employees & Roles</h2>
      <button class="btn btn-primary" id="add-employee-btn">+ Add Employee</button>
    </div>

    <div class="card">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
            <th style="padding: 12px;">Name</th>
            <th style="padding: 12px;">Email</th>
            <th style="padding: 12px;">Role</th>
            <th style="padding: 12px;">Actions</th>
          </tr>
        </thead>
        <tbody id="employees-tbody">
          <tr>
            <td style="padding: 12px;">Shop Owner</td>
            <td style="padding: 12px;">owner@vardhaman.local</td>
            <td style="padding: 12px;"><span class="badge badge-success">owner</span></td>
            <td style="padding: 12px;"><button class="btn" style="padding: 4px 8px; font-size: 12px;">Edit</button></td>
          </tr>
          <tr>
            <td style="padding: 12px;">Lead Engineer</td>
            <td style="padding: 12px;">engineer@vardhaman.local</td>
            <td style="padding: 12px;"><span class="badge badge-warning">engineer</span></td>
            <td style="padding: 12px;"><button class="btn" style="padding: 4px 8px; font-size: 12px;">Edit</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  document.getElementById("add-employee-btn").onclick = () => {
    showToast("Add employee modal will open here.");
  };
}
