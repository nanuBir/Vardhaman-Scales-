// UI Helpers (Toast, Modal, Confirm)
export function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.cssText = "position: fixed; bottom: 80px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 8px;";
    document.body.appendChild(container);
  }
  
  const toast = document.createElement("div");
  toast.className = `glass badge badge-${type === "success" ? "success" : type === "error" ? "danger" : "warning"}`;
  toast.style.cssText = "padding: 12px 18px; font-size: 14px; box-shadow: var(--shadow); animation: fadeIn 0.2s ease;";
  toast.textContent = message;
  
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 200);
  }, 3000);
}

export function showConfirm(title, message, onConfirm) {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  modal.innerHTML = `
    <div class="card" style="max-width: 400px; width: 100%;">
      <h3>${title}</h3>
      <p style="margin: 12px 0 20px 0; color: var(--text-muted);">${message}</p>
      <div style="display: flex; gap: 10px; justify-content: flex-end;">
        <button class="btn" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" id="modal-ok" style="background: var(--danger);">Confirm</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  
  modal.querySelector("#modal-cancel").onclick = () => modal.remove();
  modal.querySelector("#modal-ok").onclick = () => {
    modal.remove();
    onConfirm();
  };
}
