// Label & Invoice Printing Engine
import { store } from "./state.js";

export function printThermalLabel(data) {
  const state = store.getState();
  const shopName = state.shopSettings?.shopName || "Vardhaman Scales";
  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <html>
      <head>
        <title>Print Label</title>
        <link rel="stylesheet" href="./styles/print.css">
      </head>
      <body>
        <div class="thermal-label">
          <div>
            <strong>${data.serviceNo || "#0001"}</strong><br>
            ${data.model || "Device"}<br>
            ${data.customerName || "Customer"}<br>
            <span style="font-size:7px; color:#333;">${shopName}</span>
          </div>
          <div>
            <!-- QR Placeholder -->
            <div style="width:20mm;height:20mm;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-size:8px;">QR</div>
          </div>
        </div>
        <script>
          window.onload = () => { window.print(); window.close(); };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
