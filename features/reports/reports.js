// Reports Hub Module
import { renderSalesReport } from "./sales.js";
import { renderServiceReport } from "./service.js";
import { renderInventoryReport } from "./inventory.js";
import { renderParcelsReport } from "./parcels.js";
import { renderMoneyReport } from "./money.js";
import { renderEmployeesReport } from "./employees.js";

export function renderReportsView(containerEl) {
  containerEl.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 22px; font-weight: 600;">Reports & Analytics</h2>
      <p style="color: var(--text-muted); font-size: 13px;">Comprehensive insights, charts, sales trends, and financial summaries</p>
    </div>

    <!-- Reports Sub-Tabs -->
    <div class="card" style="margin-bottom: 20px; display: flex; gap: 10px; flex-wrap: wrap;">
      <button class="btn btn-primary rep-tab" data-tab="sales">Sales</button>
      <button class="btn rep-tab" data-tab="service">Service Center</button>
      <button class="btn rep-tab" data-tab="inventory">Inventory</button>
      <button class="btn rep-tab" data-tab="parcels">Parcels</button>
      <button class="btn rep-tab" data-tab="money">Money & Profit</button>
      <button class="btn rep-tab" data-tab="employees">Employees</button>
    </div>

    <div id="report-content-area"></div>
  `;

  const contentArea = document.getElementById("report-content-area");
  renderSalesReport(contentArea);

  document.querySelectorAll(".rep-tab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".rep-tab").forEach(b => { b.classList.remove("btn-primary"); b.classList.add("btn"); });
      btn.classList.add("btn-primary");
      const tab = btn.dataset.tab;
      if (tab === "sales") renderSalesReport(contentArea);
      if (tab === "service") renderServiceReport(contentArea);
      if (tab === "inventory") renderInventoryReport(contentArea);
      if (tab === "parcels") renderParcelsReport(contentArea);
      if (tab === "money") renderMoneyReport(contentArea);
      if (tab === "employees") renderEmployeesReport(contentArea);
    };
  });
}
