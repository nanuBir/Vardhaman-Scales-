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
    <div class="page-header">
      <h2>Employees & Roles</h2>
      <button class="btn btn-primary" id="add-employee-btn">+ Add Employee</button>
    </div>

    <div class="card">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="employees-tbody">
          <tr>
            <td>Shop Owner</td>
            <td>owner@vardhaman.local</td>
            <td><span class="badge badge-success">owner</span></td>
            <td><button class="btn btn-sm">Edit</button></td>
          </tr>
          <tr>
            <td>Lead Engineer</td>
            <td>engineer@vardhaman.local</td>
            <td><span class="badge badge-warning">engineer</span></td>
            <td><button class="btn btn-sm">Edit</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  document.getElementById("add-employee-btn").onclick = () => {
    showToast("Add employee modal will open here.");
  };
}
