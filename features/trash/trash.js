// Trash / Recycle Bin Module (Soft-deleted records)
import { store } from "../../core/state.js";

export function renderTrashView(containerEl) {
  const state = store.getState();
  if (state.role !== "owner") {
    containerEl.innerHTML = `<div class="card"><h3>Access Denied</h3><p>Only shop owners can access trash and recycle bin.</p></div>`;
    return;
  }

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600;">Trash / Recycle Bin</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Restore soft-deleted records or delete permanently</p>
    </div>

    <div class="card" style="padding: 32px; text-align: center; color: var(--text-muted);">
      Trash is currently empty. No soft-deleted records found.
    </div>
  `;
}
