# Vardhaman Scales — Testing Checklist

Covering all system modules across phases 1 to 10:
1. **Foundation & PWA**:
   - Theme toggle (light/dark Claude AI aesthetic), liquid glass effects, responsive sidebar drawer & bottom nav, PWA installation & service worker cache (`vardhaman-v11`).
2. **Auth & Roles**:
   - Email/password login, demo login, role restrictions (`owner`, `manager`, `staff`, `engineer`).
3. **Service Center**:
   - Create ticket with sequential counter (1-1000 reset), thermal label printing (50x25mm), customer tracking QR, public tracking view (`#/t/...`), engineer dashboard & camera/hardware scanner.
4. **Inventory & Stock**:
   - Products CRUD, stock-add purchase entry, Code128 barcode labels via JsBarcode, stock ledger, CSV/Excel import-export via SheetJS.
5. **Sales & POS Billing**:
   - Stock-linked sales, payment modes (Cash, UPI, Card, Due), A4 & thermal invoice printing, WhatsApp receipt sharing.
6. **Customers & Suppliers**:
   - Directory management, payable/receivable balances, quick call & WhatsApp, ledger profiles.
7. **Parcels, Returns & Pending Orders**:
   - Outbound dispatch tracking, logistics partners, sale/purchase returns, pending order conversion.
8. **History & Global Search**:
   - Unified timeline across all records, search bar, CSV export.
9. **Reports & Analytics**:
   - Sales trends, Chart.js graphs, service turnaround, inventory valuation, money & profit reports.
10. **Settings, Audit, Notifications & Trash**:
    - Shop profile configuration (phone, address, GSTIN, UPI), audit logs, notifications center, recycle bin.
