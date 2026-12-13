// History & Unified Timeline Module
import { store } from "../../core/state.js";
import { showToast } from "../../core/ui.js";
import { formatCurrency } from "../../core/utils.js";
import { getTickets } from "../service/service.js";
import { getSales } from "../sales/sales.js";
import { getParcels } from "../parcels/parcels.js";

let searchJumpBound = false;

export function renderHistoryView(containerEl, preFilterType = "") {
  const tickets = getTickets();
  const sales = getSales();
  const parcels = getParcels();

  // Combine into unified timeline items
  let timelineItems = [
    ...tickets.map(t => ({ id: t.id, type: 'Service', ref: t.serviceNo, title: `${t.model} — ${t.customerName}`, status: t.status, amount: t.estimateAmount, date: t.createdAt })),
    ...sales.map(s => ({ id: s.id, type: 'Sale', ref: s.invoiceNo, title: `Sale to ${s.customerName}`, status: s.status, amount: s.total, date: s.createdAt })),
    ...parcels.map(p => ({ id: p.id, type: 'Parcel', ref: p.lrNo, title: `Parcel to ${p.customerName} (${p.city})`, status: p.status, amount: p.freight, date: p.createdAt }))
  ];

  // Sort by date descending
  timelineItems.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (preFilterType) {
    timelineItems = timelineItems.filter(item => item.type.toLowerCase() === preFilterType.toLowerCase());
  }

  // Query handed over from the global search box (top header).
  const pendingQuery = (sessionStorage.getItem("sb_search_q") || "").trim();
  sessionStorage.removeItem("sb_search_q");
  if (pendingQuery) {
    const q = pendingQuery.toLowerCase();
    timelineItems = timelineItems.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.ref.toLowerCase().includes(q) ||
      item.status.toLowerCase().includes(q)
    );
  }
  const safeQuery = pendingQuery.replace(/"/g, "&quot;").replace(/</g, "&lt;");

  // Re-render when a global search lands while History is already open.
  if (!searchJumpBound) {
    searchJumpBound = true;
    window.addEventListener("shopdesk:search-jump", () => {
      const app = document.getElementById("app-view");
      if (app && window.location.hash === "#/history") {
        renderHistoryView(app);
      }
    });
  }

  containerEl.innerHTML = `
    <div class="page-header">
      <div>
        <h2>History & Unified Timeline</h2>
        <p style="color: var(--text-muted); font-size: 13px;">Complete audit trail across services, sales, parcels, and orders</p>
      </div>
      <button class="btn btn-primary" id="export-history-btn">📥 Export Filtered CSV</button>
    </div>

    <!-- Filters Bar -->
    <div class="card" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
      <select id="hist-type-filter" style="width: 160px;">
        <option value="">All Record Types</option>
        <option value="Service" ${preFilterType === 'Service' ? 'selected' : ''}>Service</option>
        <option value="Sale" ${preFilterType === 'Sale' ? 'selected' : ''}>Sale</option>
        <option value="Parcel" ${preFilterType === 'Parcel' ? 'selected' : ''}>Parcel</option>
      </select>
      <input type="text" id="hist-search" value="${safeQuery}" placeholder="Search title, reference..." style="flex: 1; min-width: 200px; font-size: 13px;">
    </div>

    <div class="card">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 13px;">
              <th>Timestamp</th>
              <th>Type</th>
              <th>Reference #</th>
              <th>Description</th>
              <th>Status</th>
              <th>Amount (₹)</th>
            </tr>
          </thead>
          <tbody id="history-tbody">
            ${renderHistoryRows(timelineItems)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("hist-type-filter").onchange = (e) => {
    renderHistoryView(containerEl, e.target.value);
  };

  document.getElementById("hist-search").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = timelineItems.filter(item => 
      item.title.toLowerCase().includes(q) || 
      item.ref.toLowerCase().includes(q)
    );
    document.getElementById("history-tbody").innerHTML = renderHistoryRows(filtered);
  };

  document.getElementById("export-history-btn").onclick = () => {
    if (typeof XLSX === "undefined") {
      showToast("SheetJS not loaded.", "error");
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(timelineItems);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "History");
    XLSX.writeFile(workbook, "Vardhaman_Scales_History.xlsx");
    showToast("History exported successfully!");
  };
}

function renderHistoryRows(items) {
  if (items.length === 0) {
    return `<tr><td colspan="6" style="padding: 18px; text-align: center; color: var(--text-muted);">No history records found.</td></tr>`;
  }
  return items.map(item => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="font-size: 12px; color: var(--text-muted);">${new Date(item.date).toLocaleString()}</td>
      <td><span class="badge badge-success">${item.type}</span></td>
      <td style="font-weight: 600; color: var(--accent-ink);">${item.ref}</td>
      <td style="font-weight: 500;">${item.title}</td>
      <td><span class="badge badge-warning">${item.status}</span></td>
      <td style="font-weight: 600;">${item.amount ? formatCurrency(item.amount) : 'N/A'}</td>
    </tr>
  `).join("");
}
