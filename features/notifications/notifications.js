// Notifications Center Module
export function renderNotificationsView(containerEl) {
  const notifications = [
    { id: "n1", title: "Low Stock Alert", message: "Table Top Scale 10kg is running low (2 units left).", time: "10m ago", read: false },
    { id: "n2", title: "Overdue Repair", message: "Ticket #0001 is overdue for delivery.", time: "1h ago", read: false }
  ];

  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 20px; font-weight: 600;">Notifications & Alerts</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Low stock alerts, overdue services, and customer approvals</p>
    </div>

    <div class="card" style="display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      ${notifications.map(n => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: var(--surface-2); border-radius: var(--radius-sm);">
          <div>
            <strong style="color: var(--accent-ink);">${n.title}</strong>
            <div style="font-size: 13px; color: var(--text); margin-top: 2px;">${n.message}</div>
          </div>
          <span style="font-size: 11px; color: var(--text-muted);">${n.time}</span>
        </div>
      `).join("")}
    </div>
  `;
}
