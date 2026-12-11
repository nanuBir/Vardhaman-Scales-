# SHOPDESK — Master Build Prompt for OpenCode

You are a senior full-stack engineer + product designer. Build a COMPLETE, production-quality
**offline-shop management app** (service center + inventory + sales + parcels) for a small
shop in India with ~15 employees. Work autonomously, phase by phase, and push to GitHub.
Do not ask me questions unless something is truly blocking. Where I haven't specified,
make the professional choice yourself and note it in `docs/DECISIONS.md`.

> The app UI must be 100% **English**. (Owner chats in Hinglish, but the product is English.)

---

## 0. Working rules (IMPORTANT)

1. **Modular code, one file per feature.** Each feature lives in its own independent file/folder
   so I can understand and update one feature without touching others. Never dump everything
   into one giant file. Shared things (theme, router, firebase, utils) go in `core/`.
2. Work in **phases** (Section 14). After each phase: run a basic check, `git commit`, `git push`.
3. Ask me ONCE at the start for: GitHub repo URL + token, Firebase web config.
   Store the token only in the local git remote / env. **Never commit tokens or write them in files.**
4. Keep a `README.md` (setup, deploy, Firebase steps in plain words) and `docs/DECISIONS.md`.
5. I'm building on a phone (Termux): **no heavy build tools.** Use plain **HTML + CSS + vanilla
   JavaScript (ES modules)**, libraries from CDN, deploy to **GitHub Pages**. No Node build step required.
6. Make it a **PWA** (manifest + service worker, installable on Android, works with slow network,
   caches the app shell). Optional last phase: APK via GitHub Actions + Capacitor.
7. Write clean, commented code. Handle loading, empty, error states everywhere.

---

## 1. Tech stack

- Frontend: HTML, CSS, vanilla JS ES modules, hash-based router (`#/service`, `#/inventory` ...)
- Backend: **Firebase** — Authentication (email + password), Firestore, (Storage optional for photos)
- Firebase SDK: modular v10+ via `https://www.gstatic.com/firebasejs/...` CDN imports
- Charts: Chart.js (CDN)
- QR generate: `qrcode-generator` or `qrcodejs` (CDN)
- Barcode generate: JsBarcode (CDN)
- Scanner: `html5-qrcode` (CDN) with camera; also support USB/Bluetooth barcode scanner (keyboard wedge input)
- Export: SheetJS (xlsx/CSV) and print-to-PDF via print CSS
- Hosting: GitHub Pages

### Folder structure

```
/index.html
/manifest.json
/sw.js
/assets/icons/...
/core/
  firebase.js        // init, auth, db helpers
  router.js          // hash router + route guards by role
  state.js           // tiny store (current user, role, settings)
  theme.js           // light/dark toggle + persistence
  ui.js              // toast, modal, bottom-sheet, confirm, skeleton loaders
  utils.js           // date, currency (₹), id, debounce, validators
  print.js           // label + invoice printing engine
  scanner.js         // camera + hardware scanner wrapper
  permissions.js     // role -> allowed modules/actions
/styles/
  tokens.css         // colors, spacing, radius, blur variables (light + dark)
  base.css  layout.css  components.css  glass.css  print.css
/features/
  auth/  dashboard/  service/  engineer/  inventory/  sales/  purchases/
  parcels/  returns/  pending-orders/  customers/  suppliers/
  history/  reports/  employees/  settings/  tracking-public/
  (each folder: <feature>.js, <feature>.html-template or render fns, <feature>.css if needed)
/docs/  DECISIONS.md  FIRESTORE_SCHEMA.md
/firestore.rules
/firestore.indexes.json
```

---

## 2. Design system (VERY IMPORTANT — follow exactly)

### 2.1 Overall feel
- **Claude AI–style** interface: calm, warm, minimal, generous whitespace, soft rounded corners,
  clean typography, subtle borders, very little visual noise.
- **Swipe billing app–style** mobile home: top header, small icon-in-box tiles grouped inside
  rounded section cards, bottom navigation bar.
- **Liquid glass** (iOS-like): translucent surfaces with `backdrop-filter: blur(20px) saturate(160%)`,
  1px semi-transparent light border, soft inner highlight, soft shadow. Use on: bottom nav,
  top header, side panel, modals, bottom sheets, floating buttons. Use solid cards for dense data
  tables so text stays readable. Add `@supports not (backdrop-filter)` fallback.

### 2.2 Themes (Light + Dark, switch in header/settings, remember choice, follow system by default)
Use CSS variables in `tokens.css`. Suggested palette (match Claude's look):

| Token | Light | Dark |
|---|---|---|
| --bg | #FAF9F5 | #1F1E1D |
| --surface | #FFFFFF | #2A2927 |
| --surface-2 | #F1EFE8 | #323130 |
| --border | rgba(0,0,0,.08) | rgba(255,255,255,.09) |
| --text | #1F1E1D | #ECE9E1 |
| --text-muted | #6B675F | #A8A398 |
| --accent | #C96442 | #D97757 |
| --success / --warning / --danger / --info | calm tones, same in both, tuned for contrast |

- Font: system UI stack or `Inter`; headings slightly tighter. Numbers use tabular figures.
- Spacing scale 4/8/12/16/20/24/32. Radius 12/16/20/28. Consistent paddings and margins everywhere.
- Touch targets ≥ 44px. Smooth 150–250ms transitions. Respect `prefers-reduced-motion`.
- Icons: one consistent line-icon set (Lucide via CDN or inline SVG). Small icon inside a rounded
  tinted box for every tile.

### 2.3 Layout
**Mobile (<900px)** — like Swipe:
- Top **header** (glass): shop/profile switcher on left ("Bir ▾" style user menu), search icon,
  scan-QR icon, notifications bell, theme toggle.
- **Home screen** is a scroll of rounded section cards:
  1. Hero/summary card: "This Month" — Services Open, Ready, Sales ₹, Stock Value, Parcels in transit
     (small stat boxes in a row, tap to open)
  2. **Create** card: grid of small icon boxes — New Service, Add Stock, New Sale, New Parcel,
     Sale Return, New Order, + "More" (opens bottom sheet)
  3. **Quick Access** card: grid of small icon boxes — Service List, Inventory, History, Customers,
     Suppliers, Pending Orders, Reports, Scan QR, Employees, Settings
  4. Today's alerts card: low stock, overdue services, parcels not delivered > X days
- **Bottom navigation (glass), 5 items**: Home · Service · (center big "+" Create) · Inventory · More.
  "More" opens a sheet with the rest of the modules.

**Desktop/tablet (≥900px)** — like Claude web:
- Persistent **left side panel** (collapsible): logo, "New Service" primary button, module list
  (grouped: Operations / Stock / Parties / Insights / Admin), recent items section,
  user profile + theme toggle at bottom. Content area centered with max-width and nice padding.
- On mobile the same panel appears as a slide-in **drawer** from the hamburger.

### 2.4 Components to build once and reuse
Button variants, icon-box tile, stat card, section card, data table (sticky header, sortable,
paginated, responsive → turns into cards on mobile), form fields with validation, searchable
select, date range picker, chips/filters bar, status badge, timeline, modal, bottom sheet,
toast, skeleton loader, empty state, confirm dialog, floating action button.

---

## 3. Auth & roles (Firebase)

- Email + password login (admin creates employee accounts from Employees module; show a
  login screen with logo, glass card, "Forgot password" via Firebase reset email).
- Roles stored in Firestore `users/{uid}`: `owner`, `manager`, `staff`, `engineer`.
- Permissions matrix in `core/permissions.js`:
  - **owner**: everything, incl. employees, settings, reports, delete/void, cost prices.
  - **manager**: everything except employee management/settings critical items.
  - **staff**: create service, sale, parcels, view inventory (no cost price), customers.
  - **engineer**: ONLY engineer dashboard (assigned/open services, scan, update status/parts/amount).
- Enforce in UI (hide modules) AND in `firestore.rules` (real security).
- Every write stores `createdBy`, `createdAt`, `updatedBy`, `updatedAt`. Keep an **audit log**
  (`audit/{id}`: who, what, when, before/after for important changes like status, price, stock, delete).
- Soft delete only (`isDeleted: true`), never hard delete business data.
- Session timeout optional setting. Show "Offline" banner when no network; Firestore offline
  persistence enabled so shop can keep working briefly offline.

---

## 4. SERVICE module (core feature — build very carefully)

### 4.1 Quick "Create Service Ticket" (one-screen form, fast, mobile friendly)
Fields: Customer name*, Mobile number* (10-digit validation, autocomplete from existing customers),
Product / Model name*, Brand, Serial/IMEI (optional, scan supported), Problem description*,
Accessories received (chips + free text), Estimated amount ₹*, Advance paid (optional),
Expected delivery date, Priority (Normal/Urgent), Assign engineer (optional dropdown),
Photos (optional, up to 3).
Buttons: **Save & Print Label**, Save, Save & Print Customer Slip.

### 4.2 Service number
- Sequential per shop: **1, 2, 3 … 1000, then resets to 1.**
- Generate with a **Firestore transaction** on `counters/service` so two employees never get the same number.
- Because numbers repeat, every ticket also has a unique internal `id` and `cycle` (reset count).
  On reset, **skip any number still held by an open (not delivered/closed) ticket**.
- Display format: `#0001` style on labels (4 digits) — keep it short for the small label.
- Searching a number shows the latest match first and lists older cycles under it.

### 4.3 Status flow (configurable in Settings, default)
`Received → Diagnosing → Estimate Sent → Waiting for Customer Approval → Approved → In Repair →
Waiting for Parts → Ready → Delivered` plus `Rejected/Returned Unrepaired` and `Cancelled`.
Each change is stored in a **timeline** (status, note, amount change, by whom, when).
Customer approval step: engineer adds final amount → status "Waiting for Approval" →
staff records customer confirmation (call/WhatsApp/in person, with note) → engineer continues →
marks **Ready** only after confirmation. Block "Ready" if approval is required and not recorded.
Delivered: record final bill amount, payment mode (Cash/UPI/Card/Due), amount received, warranty days.

### 4.4 LABEL PRINT — thermal, 50mm × 25mm (critical)
- Print engine in `core/print.js` using a hidden print iframe + `@page { size: 50mm 25mm; margin: 0 }`.
- Label content (tight layout, readable, black on white, no color):
  - Left: **QR code** (about 20×20 mm)
  - Right: Service number big (`#0123`), Date (DD/MM/YY), Customer first name/short, Model (truncated),
    Shop name tiny.
- QR contains a **secure tracking URL**: `https://<user>.github.io/<repo>/#/t/<randomToken>`
  (random 12+ char token, NOT the sequential number, so nobody can guess other tickets).
- **Second print: Customer slip** (same 50×25 or optional A6/58mm roll) with the same QR, service no,
  date, model, estimate, shop phone, "Scan to track your repair". Offer "Print 1/2/N copies".
- Print preview modal with copy count, a "Test label" button, and calibration offsets
  (X/Y offset, scale) saved in Settings because every thermal printer differs.
- Must work with any thermal printer through the Android/Chrome print dialog, and also
  support **Web Bluetooth / WebUSB ESC-POS/TSPL direct print as an optional "Advanced printer"**
  in Settings (fallback to browser print if unsupported).

### 4.5 Customer QR view (public, no login)
- Page `features/tracking-public/`: shows only **safe** info: service no, device, current status,
  timeline of status updates, estimate/final amount, expected date, shop contact + "Call shop" /
  "WhatsApp shop" buttons.
- Data comes from a separate collection `publicTracking/{token}` (a sanitized copy kept in sync
  by the app on every change) so customer data like other tickets is never exposed.
  Rules: allow `get` by token only, no `list`.

### 4.6 Engineer dashboard (separate, simple, fast)
- Engineer logs in on own phone → sees **their dashboard**: tabs: Assigned to me · Open · Waiting for parts · Ready · Today.
- Big **Scan QR** button (camera). On scan → opens that ticket's engineer view directly
  (if not logged in → login first, then redirect back to the ticket).
- Engineer can: change status, add diagnosis notes, **add parts used / charges (line items)**, which auto-updates
  the amount, add photos, request customer approval (with final amount), mark Ready.
  Parts added from inventory (searchable/scan) **reduce stock** when ticket is Delivered/approved (configurable)
  with a stock movement record `reason: service_consumption, ref: ticketId`.
- Engineer cannot see sales/cost/reports/other modules.
- Staff/owner scanning the same QR sees the full ticket (all roles see what their role allows).

### 4.7 Service list
Filters: status, engineer, date range, priority, overdue, payment due. Search by customer, mobile,
service no, model, serial. Card view on mobile, table on desktop. Bulk print labels.

---

## 5. INVENTORY module (stock lives here)

- **Products**: name*, SKU (auto or manual), barcode / serial number (manual or scan), brand, category,
  unit, **purchase price**, **selling price**, MRP, GST % (optional toggle), HSN (optional),
  min stock level (low-stock alert), location/rack, photo, notes, active flag.
- **Stock Add (Purchase entry) form** — a full proper form: supplier, invoice no, date,
  multiple product lines (search/scan to add, qty, purchase price, selling price, batch/serial list),
  tax, extra charges, paid/due amount, payment mode, attachment. Saves a **purchase** + **stock movements**.
- **Serial-tracked items**: option per product to track each unit by serial number
  (enter many serials in one go / scan one by one). Sales must pick an available serial.
- **Barcode labels**: print product labels at **50×25 mm** — barcode (Code128 of barcode/SKU/serial),
  product name, price (toggle), optional QR; choose **number of copies**, or "one label per unit/serial",
  or print the manufacturer's existing barcode as received. Same calibration settings.
- **Stock ledger**: every change is a movement `{productId, type: purchase|sale|return_in|return_out|
  service_use|adjustment|damage, qty, ref, by, at}`. Current stock = derived/maintained by transactions.
  Manual adjustment needs a reason + owner/manager permission.
- Views: stock list (qty, value, low-stock badges), product detail (ledger, price history, sales stats),
  low stock, out of stock, dead stock (no sale in 90 days), category/brand filters, CSV/Excel import & export.

---

## 6. SALES module (minimal, stock-linked)

- **No product master here** — sale uses only products that exist in inventory.
- New Sale: customer (existing/walk-in), add items by **search or barcode scan**, qty, price (editable by
  permission), discount (₹/%), GST optional, payment (Cash/UPI/Card/Split/Due), notes.
- Saving a sale **automatically reduces stock** using a Firestore transaction (block if insufficient
  stock unless owner allows negative). Printable invoice/receipt (A4 + 58/80mm thermal) with shop details.
- Sale list with filters, view/print/share (WhatsApp link with invoice summary), edit/void with audit
  (void restores stock).
- Customer due/credit tracking with "receive payment" entries.

---

## 7. PARCELS (outbound dispatch) module

Record every parcel sent: item(s) (pick from inventory/sale/service or free text), qty,
customer details (name, mobile, address, pincode, city), **delivery location**,
**logistics partner** (Porter / Delhivery / DTDC / India Post / Blue Dart / custom — manageable list in Settings),
**LR number / tracking no**, booking date, freight charge, who pays (sender/receiver/COD),
COD amount, declared value, vehicle/driver details for Porter, expected delivery date,
photo of LR slip, status (`Booked → In Transit → Out for Delivery → Delivered / Failed / RTO`),
timeline of status updates, notes, linked sale/order/service ticket.
- Filters: partner, status, date range, city, LR no, customer. Alerts for parcels not delivered > N days.
- **Return parcels**: log inbound returned parcels (RTO / customer return) with LR no, reason, condition,
  linked original parcel; action: restock / send to service / write-off — stock updates accordingly.

---

## 8. RETURNS

- **Sale return**: pick original sale (search by invoice/customer), choose items/qty/reason, refund mode,
  restock or damaged; creates credit note + stock movement + customer ledger entry.
- **Purchase return** (return to supplier): items, qty, reason, debit note, reduces stock, supplier ledger.
- **Return parcel**: see Section 7.

## 9. PENDING ORDERS

Customer orders for items not in stock or to be delivered later: customer, items, qty, advance paid,
expected date, priority, status (`Pending → Ordered from Supplier → Arrived → Delivered/Cancelled`),
link to supplier purchase, one-tap convert to Sale/Parcel when stock arrives, reminders for overdue.

## 10. CUSTOMERS & SUPPLIERS

- **Customers**: name, mobile (unique), address, GST optional, tags, notes. Profile page shows full
  history: services, sales, parcels, returns, dues, total business. Quick call/WhatsApp buttons.
- **Suppliers**: name, contact, GST, address, products supplied, purchase history, payable balance,
  payments made, return history.
- Both: add/edit/merge duplicates, import/export, ledger view with running balance.

---

## 11. HISTORY & GLOBAL SEARCH (one place for everything)

- **Global search bar** (always in header, shortcut `/`): searches customer name, mobile, service number,
  model, serial/IMEI, invoice no, LR number, product name, barcode — returns grouped results.
- **Scan QR/barcode anywhere** → opens the full record instantly (ticket, product, parcel).
- **History page**: unified timeline of all records with powerful filters (record type, date range, customer,
  service no, mobile, model, status, employee, payment mode, amount range) + saved filters + export.
- Debounced search, recent searches, keyboard-friendly, fast on mobile. Create the needed Firestore
  composite indexes and list them in `firestore.indexes.json`. Maintain a lowercase `searchKeywords`
  array on documents for prefix/contains search.

---

## 12. REPORTS & ANALYTICS (Chart.js, date-range + compare-with-previous)

Daily / Weekly / Monthly / Yearly / Custom for:
- Sales: revenue, profit (selling − purchase), by product/category/employee/payment mode, top & slow products
- Services: tickets created vs delivered, avg turnaround time, by status, by engineer, by brand/model,
  revenue from service, pending/overdue, rejection rate
- Inventory: stock value, low/out-of-stock, fast/slow/dead stock, purchase vs sale, stock movement
- Parcels: by logistics partner, cost, delivery success/failed/RTO, avg delivery time
- Money: cash/UPI/card split, receivables (customer dues), payables (supplier dues), expenses (simple expense module), daily cash closing
- Employee performance
- Export every report to **PDF (print) and Excel/CSV**; owner-only access to profit/cost reports.

---

## 13. EXTRA features (you decide & implement — professional shop essentials)

- Dashboard widgets with today/week/month toggles, alerts, and shortcuts
- **Settings**: shop profile (name, logo, address, GSTIN, phone, UPI id), invoice/label templates,
  label calibration, printer setup, service status list, logistics partners list, service-number start/limit,
  tax toggle, units, categories/brands, theme default, data backup/export (full JSON/Excel), import
- Notifications / in-app reminders (overdue service, low stock, pending order due, parcel stuck)
- WhatsApp click-to-chat message templates (service received, ready for pickup, parcel booked with LR)
- Warranty tracking for sold products and for repairs
- Simple **expense** entries and daily cash book
- Employee attendance (simple) optional
- Soft-delete **Trash/Recycle** with restore (owner)
- Activity/audit log viewer (owner)
- Keyboard shortcuts on desktop, undo toast for deletes
- Accessibility basics, i18n-ready strings (but only English shipped)

---

## 14. Phases (commit + push after each)

1. **Foundation**: repo structure, tokens.css (light/dark), glass styles, router, layout (side panel + mobile header + bottom nav), theme toggle, PWA basics.
2. **Auth & roles**: Firebase init, login, users, permissions, Firestore rules v1, employees module.
3. **Service**: create ticket, number counter, list, detail, timeline, label/slip printing, public tracking, QR.
4. **Engineer dashboard + scanner**.
5. **Inventory + stock add + barcode labels + ledger**.
6. **Sales + customers + suppliers + purchases**.
7. **Parcels + returns + pending orders**.
8. **History + global search + indexes**.
9. **Reports & dashboard charts**.
10. **Settings, notifications, backup/export, audit log, polish, empty states, performance, README**.
11. (Optional) **APK build** with GitHub Actions + Capacitor; Play-store-ready icons.

---

## 15. Firestore data model (create `docs/FIRESTORE_SCHEMA.md` and follow it)

Collections: `users`, `settings`, `counters`, `customers`, `suppliers`, `products`, `stockMovements`,
`purchases`, `sales`, `saleReturns`, `purchaseReturns`, `serviceTickets` (+ subcollection `timeline`),
`publicTracking`, `parcels` (+ `timeline`), `parcelReturns`, `pendingOrders`, `expenses`, `payments`, `audit`.
Use transactions/batched writes wherever stock or counters change. Index everything searched/filtered.
Write strict `firestore.rules`: authenticated only, role checks via `users/{uid}.role`, engineers limited
to service tickets, `publicTracking` readable by exact token only, no deletes of business data.

---

## 16. Quality checklist (verify before final push)

- [ ] Light & dark both look like Claude AI (warm, calm), glass effects work, no unreadable text
- [ ] Mobile home looks like Swipe: header, section cards with small icon boxes, bottom nav
- [ ] Desktop side panel like Claude, collapsible; mobile drawer works
- [ ] Service numbers go 1→1000→1, no duplicates under simultaneous use, skip open tickets
- [ ] Label prints exactly 50×25 mm with QR + number + date; copies option; calibration saved
- [ ] Customer QR opens safe public page; engineer QR scan opens engineer view (login redirect works)
- [ ] Sale reduces stock atomically; returns add stock back; ledger always matches
- [ ] Global search + QR scan open the right full record
- [ ] Roles enforced in both UI and Firestore rules
- [ ] Works as PWA, offline banner, no console errors, no secrets committed
- [ ] README explains: create Firebase project, enable Email/Password, paste config, deploy rules,
      create first owner account, enable GitHub Pages

## 17. Start now

1. Ask me for: GitHub repo URL, GitHub token, Firebase web config.
2. Clone the repo, begin Phase 1, and continue through all phases, pushing after each.
3. At the end, give me a short summary: live URL, how to create the first owner user, and what to test first.
