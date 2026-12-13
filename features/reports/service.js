// Service Analytics Report Module
import { formatCurrency } from "../../core/utils.js";
import { getTickets } from "../service/service.js";

export function renderServiceReport(containerEl) {
  const tickets = getTickets();
  const delivered = tickets.filter(t => t.status === "Delivered").length;
  const inRepair = tickets.filter(t => t.status === "In Repair").length;
  const totalRev = tickets.reduce((sum, t) => sum + (t.estimateAmount || 0), 0);

  containerEl.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--accent-ink);">${tickets.length}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Service Tickets</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--success);">${delivered}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Delivered Repairs</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--warning);">${formatCurrency(totalRev)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Service Estimated Revenue</div>
      </div>
    </div>
  `;
}
