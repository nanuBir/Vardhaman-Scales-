// Theme management (Light / Dark)
export function initTheme() {
  const savedTheme = localStorage.getItem("sb_theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  setTheme(savedTheme);
}

export function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("sb_theme", theme);
  syncMetaThemeColor();
  // Charts and sparklines bake in CSS token colors, so let views redraw.
  document.dispatchEvent(new CustomEvent("shopdesk:theme-changed", { detail: { theme } }));
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

// Keep the Android status bar / browser chrome in the burgundy palette.
function syncMetaThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const bg = getComputedStyle(document.documentElement)
    .getPropertyValue("--bg")
    .trim();
  if (bg) meta.setAttribute("content", bg);
}
