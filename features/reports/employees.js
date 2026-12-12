// Employee Performance Report Module
export function renderEmployeesReport(containerEl) {
  containerEl.innerHTML = `
    <div class="card" style="padding: 24px;">
      <h3 style="margin-bottom: 12px;">Employee Performance & Activity</h3>
      <p style="color: var(--text-muted); font-size: 13px;">Tracking sales created, services handled, and repair turnaround times per employee.</p>
      <div style="margin-top: 20px;">
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted);">
              <th style="padding: 10px;">Employee Name</th>
              <th style="padding: 10px;">Role</th>
              <th style="padding: 10px;">Services Handled</th>
              <th style="padding: 10px;">Sales Invoices</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid var(--border);">
              <td style="padding: 10px; font-weight: 500;">Shop Owner</td>
              <td style="padding: 10px;"><span class="badge badge-success">owner</span></td>
              <td style="padding: 10px;">12</td>
              <td style="padding: 10px;">24</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: 500;">Lead Engineer</td>
              <td style="padding: 10px;"><span class="badge badge-warning">engineer</span></td>
              <td style="padding: 10px;">18</td>
              <td style="padding: 10px;">0</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}
