// Global Error Overlay & Catching
export function initErrorOverlay() {
  window.addEventListener("error", (event) => {
    showErrorBox(event.message, event.filename, event.lineno);
  });

  window.addEventListener("unhandledrejection", (event) => {
    showErrorBox(event.reason?.message || String(event.reason), "Promise Rejection", 0);
  });
}

function showErrorBox(message, file, line) {
  let box = document.getElementById("global-error-box");
  if (!box) {
    box = document.createElement("div");
    box.id = "global-error-box";
    box.style.cssText = "position: fixed; top: 0; left: 0; right: 0; background: #dc2626; color: #fff; padding: 12px 16px; z-index: 999999; font-family: monospace; font-size: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); display: flex; flex-direction: column; gap: 4px;";
    document.body.prepend(box);
  }
  box.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; font-weight: bold;">
      <span>⚠️ App Error Caught</span>
      <button onclick="this.parentElement.parentElement.remove()" style="background: transparent; border: none; color: #fff; font-size: 16px; cursor: pointer;">✕</button>
    </div>
    <div><strong>Message:</strong> ${message}</div>
    <div style="font-size: 11px; opacity: 0.9;">File: ${file || 'unknown'} : Line ${line || 0}</div>
  `;
}
