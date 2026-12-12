// Invoice & Receipt Printing Module
import { store } from "../../core/config.js";
import { formatCurrency } from "../../core/utils.js";

export function openInvoicePrintModal(sale) {
  const state = store.getState();
  const shop = state.shopSettings || {};

  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 520px; width: 100%; padding: 24px; text-align: center;">
      <h3 style="margin-bottom: 12px;">Invoice / Receipt (${sale.invoiceNo})</h3>
      
      <div style="background: #fff; color: #000; padding: 16px; border-radius: 4px; text-align: left; font-family: monospace; font-size: 12px; max-height: 350px; overflow-y: auto; margin-bottom: 16px;">
        <div style="text-align: center; margin-bottom: 12px;">
          <strong style="font-size: 15px;">${shop.shopName || "Vardhaman Scales"}</strong><br>
          <span>${shop.address || "Market Yard, India"}</span><br>
          <span>Phone: ${shop.phone || "+91 9876543210"} | GSTIN: ${shop.gstin || "N/A"}</span>
        </div>
        <div style="border-bottom: 1px dashed #000; margin-bottom: 8px; padding-bottom: 4px;">
          <div><strong>Invoice #:</strong> ${sale.invoiceNo}</div>
          <div><strong>Date:</strong> ${new Date(sale.createdAt).toLocaleString()}</div>
          <div><strong>Customer:</strong> ${sale.customerName} (${sale.mobile})</div>
        </div>
        <table style="width: 100%; font-size: 11px; margin-bottom: 8px;">
          <thead>
            <tr style="border-bottom: 1px solid #000;">
              <th style="text-align: left;">Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(i => `
              <tr>
                <td>${i.name}</td>
                <td style="text-align: center;">${i.qty}</td>
                <td style="text-align: right;">${formatCurrency(i.price)}</td>
                <td style="text-align: right;">${formatCurrency(i.price * i.qty)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        <div style="border-top: 1px dashed #000; padding-top: 6px; text-align: right;">
          <div>Subtotal: ${formatCurrency(sale.subtotal)}</div>
          ${sale.discount > 0 ? `<div>Discount: -${formatCurrency(sale.discount)}</div>` : ''}
          <div style="font-size: 14px; font-weight: bold; margin-top: 4px;">Grand Total: ${formatCurrency(sale.total)}</div>
          <div>Payment Mode: ${sale.paymentMode}</div>
        </div>
        <div style="text-align: center; margin-top: 16px; font-size: 10px; color: #555;">
          Thank you for your business! • Visit Again
        </div>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn" id="inv-cancel">Close</button>
        <button class="btn btn-primary" id="inv-print">Print Receipt</button>
        <button class="btn" id="inv-wa" style="background: #25D366; color: #fff;">Share WhatsApp</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#inv-cancel").onclick = () => modal.remove();
  modal.querySelector("#inv-print").onclick = () => {
    modal.remove();
    executePrintInvoice(sale, shop);
  };
  modal.querySelector("#inv-wa").onclick = () => {
    const text = encodeURIComponent(`*${shop.shopName || "Vardhaman Scales"}* Invoice ${sale.invoiceNo}\nTotal: ${formatCurrency(sale.total)}\nThank you!`);
    window.open(`https://wa.me/91${sale.mobile}?text=${text}`, '_blank');
  };
}

function executePrintInvoice(sale, shop) {
  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <html>
      <head>
        <title>Invoice ${sale.invoiceNo}</title>
        <style>
          body { font-family: monospace; font-size: 12px; color: #000; padding: 12px; }
          .center { text-align: center; }
          .right { text-align: right; }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th, td { padding: 4px; border-bottom: 1px solid #ccc; font-size: 11px; }
          th { text-align: left; }
        </style>
      </head>
      <body>
        <div class="center">
          <h2 style="margin:0;">${shop.shopName || "Vardhaman Scales"}</h2>
          <p style="margin:2px 0;">${shop.address || "Market Yard, India"}</p>
          <p style="margin:2px 0;">Phone: ${shop.phone || "+91 9876543210"} | GSTIN: ${shop.gstin || "N/A"}</p>
        </div>
        <hr style="border-top: 1px dashed #000;">
        <p><strong>Invoice #:</strong> ${sale.invoiceNo}<br>
        <strong>Date:</strong> ${new Date(sale.createdAt).toLocaleString()}<br>
        <strong>Customer:</strong> ${sale.customerName} (${sale.mobile})</p>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th class="center">Qty</th>
              <th class="right">Price</th>
              <th class="right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(i => `
              <tr>
                <td>${i.name}</td>
                <td class="center">${i.qty}</td>
                <td class="right">₹${i.price}</td>
                <td class="right">₹${i.price * i.qty}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        <div class="right">
          <p>Subtotal: ₹${sale.subtotal}<br>
          ${sale.discount > 0 ? `Discount: -₹${sale.discount}<br>` : ''}
          <strong>Grand Total: ₹${sale.total}</strong><br>
          Payment: ${sale.paymentMode}</p>
        </div>
        <p class="center" style="margin-top:20px; font-size:10px;">Thank you for your business!</p>
        <script>
          window.onload = () => { window.print(); window.close(); };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
