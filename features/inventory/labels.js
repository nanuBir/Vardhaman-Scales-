// Barcode and QR Product Labels Module (50mm x 25mm)
import { store } from "../../core/state.js";
import { formatCurrency } from "../../core/utils.js";

export function openLabelPrintModal(product) {
  const state = store.getState();
  const shopName = state.shopSettings?.shopName || "Vardhaman Scales";

  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 480px; width: 100%; padding: 24px; text-align: center;">
      <h3 style="margin-bottom: 12px;">Print Product Label (50×25 mm)</h3>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">${product.name} (${product.sku})</p>

      <!-- Label Preview Container -->
      <div id="label-preview-box" style="width: 50mm; height: 25mm; margin: 0 auto; background: #fff; color: #000; border: 1px dashed #000; padding: 2mm; display: flex; justify-content: space-between; align-items: center; box-sizing: border-box; font-family: monospace;">
        <div style="text-align: left; overflow: hidden; max-width: 28mm;">
          <div style="font-size: 9px; font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${product.name}</div>
          <div style="font-size: 8px; font-weight: bold; margin: 1px 0;">${formatCurrency(product.sellingPrice)}</div>
          <svg id="preview-barcode" style="max-width: 26mm; height: 10mm;"></svg>
          <div style="font-size: 6px; color: #333;">${shopName}</div>
        </div>
        <div style="width: 10mm; height: 10mm; background: #000; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 6px;">QR</div>
      </div>

      <div style="display: flex; gap: 12px; margin-top: 20px; justify-content: center;">
        <button class="btn" id="label-cancel">Cancel</button>
        <button class="btn btn-primary" id="label-print">Print Label(s)</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Render barcode into preview SVG using JsBarcode
  try {
    if (window.JsBarcode) {
      JsBarcode("#preview-barcode", product.barcode || product.sku, {
        format: "CODE128",
        displayValue: false,
        margin: 0,
        height: 30
      });
    }
  } catch (e) {
    console.log("Barcode render error:", e);
  }

  modal.querySelector("#label-cancel").onclick = () => modal.remove();
  modal.querySelector("#label-print").onclick = () => {
    modal.remove();
    executePrintLabels(product, shopName);
  };
}

function executePrintLabels(product, shopName) {
  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <html>
      <head>
        <title>Print Label - ${product.name}</title>
        <link rel="stylesheet" href="./styles/print.css">
        <script src="https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/11.5.0/JsBarcode.all.min.js"></script>
      </head>
      <body>
        <div class="thermal-label">
          <div style="text-align: left; overflow: hidden; max-width: 28mm;">
            <div style="font-size: 9px; font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${product.name}</div>
            <div style="font-size: 8px; font-weight: bold; margin: 1px 0;">₹${product.sellingPrice}</div>
            <svg id="print-barcode" style="max-width: 26mm; height: 10mm;"></svg>
            <div style="font-size: 6px; color: #333;">${shopName}</div>
          </div>
          <div style="width: 10mm; height: 10mm; background: #000; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 6px;">QR</div>
        </div>
        <script>
          try {
            JsBarcode("#print-barcode", "${product.barcode || product.sku}", {
              format: "CODE128",
              displayValue: false,
              margin: 0,
              height: 30
            });
          } catch(e) {}
          window.onload = () => { window.print(); window.close(); };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
