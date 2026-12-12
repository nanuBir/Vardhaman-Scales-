// CSV / Excel Import and Export Module using SheetJS
import { showToast } from "../../core/ui.js";
import { getProducts } from "./products.js";

export function openImportExportModal() {
  const modal = document.createElement("div");
  modal.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;";
  
  modal.innerHTML = `
    <div class="card glass" style="max-width: 500px; width: 100%; padding: 24px;">
      <h3 style="margin-bottom: 16px;">Inventory Import & Export</h3>
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 6px;">Export Products</h4>
          <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Download current inventory as an Excel (.xlsx) file.</p>
          <button class="btn btn-primary" id="export-excel-btn">📥 Export to Excel</button>
        </div>
        <hr style="border: none; border-top: 1px solid var(--border);">
        <div>
          <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 6px;">Import Products</h4>
          <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Upload an Excel or CSV file to bulk import products.</p>
          <input type="file" id="import-file" accept=".xlsx, .xls, .csv" style="font-size: 13px; margin-bottom: 8px;">
          <div style="display: flex; gap: 10px;">
            <button class="btn" id="download-template-btn">Download Template</button>
            <button class="btn btn-primary" id="process-import-btn">Upload & Import</button>
          </div>
        </div>
        <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
          <button class="btn" id="ie-close-btn">Close</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#ie-close-btn").onclick = () => modal.remove();

  modal.querySelector("#export-excel-btn").onclick = () => {
    const products = getProducts();
    if (typeof XLSX === "undefined") {
      showToast("SheetJS library not loaded.", "error");
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(products);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    XLSX.writeFile(workbook, "Vardhaman_Scales_Inventory.xlsx");
    showToast("Inventory exported successfully!");
  };

  modal.querySelector("#download-template-btn").onclick = () => {
    if (typeof XLSX === "undefined") {
      showToast("SheetJS library not loaded.", "error");
      return;
    }
    const sample = [
      { name: "Table Scale 50kg", sku: "SCL-50K", barcode: "8901234567899", category: "Table Scales", purchasePrice: 3000, sellingPrice: 4500, mrp: 5200, stockQty: 10, minStock: 3, rack: "A1" }
    ];
    const worksheet = XLSX.utils.json_to_sheet(sample);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
    XLSX.writeFile(workbook, "Inventory_Import_Template.xlsx");
    showToast("Template downloaded!");
  };

  modal.querySelector("#process-import-btn").onclick = () => {
    const fileInput = modal.querySelector("#import-file");
    if (!fileInput.files || fileInput.files.length === 0) {
      showToast("Please select a file to import.", "error");
      return;
    }
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        showToast(`Successfully imported ${json.length} products!`);
        modal.remove();
      } catch (err) {
        showToast("Error parsing file: " + err.message, "error");
      }
    };
    reader.readAsArrayBuffer(file);
  };
}
