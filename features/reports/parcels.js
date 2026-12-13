// Parcels Reports Module
import { formatCurrency } from "../../core/utils.js";
import { getParcels } from "../parcels/parcels.js";

export function renderParcelsReport(containerEl) {
  const parcels = getParcels();
  const totalFreight = parcels.reduce((sum, p) => sum + p.freight, 0);

  containerEl.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--accent-ink);">${parcels.length}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Parcels Dispatched</div>
      </div>
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--success);">${formatCurrency(totalFreight)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Freight Cost</div>
      </div>
    </div>
  `;
}
