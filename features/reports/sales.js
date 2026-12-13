// Sales Analytics Report Module
import { store } from "../../core/state.js";
import { formatCurrency } from "../../core/utils.js";
import { getChartTheme, applyChartDefaults } from "../../core/chart-theme.js";
import { getSales } from "../sales/sales.js";

export function renderSalesReport(containerEl) {
  const state = store.getState();
  const showProfit = state.role === "owner";
  const sales = getSales();

  const totalRev = sales.reduce((sum, s) => sum + s.total, 0);
  const totalProfit = showProfit ? totalRev * 0.25 : 0; // estimated profit margin

  containerEl.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--accent-ink);">${formatCurrency(totalRev)}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Sales Revenue</div>
      </div>
      ${showProfit ? `
        <div class="card" style="padding: 16px;">
          <div style="font-size: 24px; font-weight: 700; color: var(--success);">${formatCurrency(totalProfit)}</div>
          <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Estimated Gross Profit</div>
        </div>
      ` : ''}
      <div class="card" style="padding: 16px;">
        <div style="font-size: 24px; font-weight: 700; color: var(--warning);">${sales.length}</div>
        <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Total Invoices</div>
      </div>
    </div>

    <div class="card" style="padding: 24px; margin-bottom: 24px;">
      <h3 style="margin-bottom: 16px;">Sales Trend (Chart)</h3>
      <div style="height: 260px; position: relative;">
        <canvas id="salesChart"></canvas>
      </div>
    </div>
  `;

  // Render Chart.js with the burgundy design tokens
  setTimeout(() => {
    const ctx = document.getElementById("salesChart")?.getContext("2d");
    if (ctx && window.Chart) {
      const theme = getChartTheme();
      applyChartDefaults(window.Chart);
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: sales.map(s => s.invoiceNo),
          datasets: [{
            label: 'Sales Revenue (₹)',
            data: sales.map(s => s.total),
            backgroundColor: theme.palette[0],
            hoverBackgroundColor: theme.palette[1],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: theme.text } },
            y: {
              beginAtZero: true,
              grid: { color: theme.grid },
              ticks: { color: theme.text }
            }
          }
        }
      });
    }
  }, 100);
}
