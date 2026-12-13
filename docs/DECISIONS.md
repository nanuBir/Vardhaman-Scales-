# Architectural & Product Decisions (Vardhaman Scales)

## Phase 1 Decisions
1. **Vanilla ES Modules & CDN Integration**: To support deployment on GitHub Pages without heavy Node build steps (suitable for editing/running via Termux or web), all modules are pure ES modules loaded via CDN (Firebase v10, Tailwind/Lucide icons, Chart.js, etc.).
2. **Hash-Based Router**: Using `#/route` allows seamless client-side routing on GitHub Pages without requiring server-side fallback rewrites.
3. **Liquid Glass & Minimal Layout**: Translucent surfaces with `backdrop-filter: blur(20px)`, generous spacing, and responsive layout (swipe-style bottom nav + top header on mobile, collapsible sidebar on desktop).
4. **PWA Support**: Added `manifest.json` and service worker (`sw.js`) for offline caching and installability on Android devices.

## Design Refresh — Deep Burgundy / Wine Red (iPhone Pro finish)
1. **Single source of truth**: Every color, glass, chart and status value lives in `styles/tokens.css` (light + dark). Feature files use `var(--token)` only — no hardcoded hex values.
2. **Accent text vs accent fill**: `--accent` is used for fills/gradients/borders. For accent-colored *text*, `--accent-ink` is used (light `#8E2F3F`, dark `#E4697F`) because `--accent` in dark mode is only 4.3:1 on card surfaces. Same pattern for status colors (`--danger-ink`, `--warning-ink`, `--info-ink`, `--success-ink`) to keep WCAG AA on soft tints.
3. **Dark primary-button gradient**: White text on `--accent-hover` (`#D9546C`) is 3.9:1, so the dark gradient runs `--accent → --accent-pressed` (5.0:1 → 7.1:1). Hover "brighten" is delivered with `--accent-glow` + lift, not a lighter fill.
4. **Destructive actions are outlined**, never gradient, so `--danger` can't be confused with the burgundy primary action.
5. **Animated auras**: Three blurred burgundy blobs (`styles/background.css`) drift behind the glass at `z-index: 0`; `.app-container` sits at `z-index: 1`. Disabled under `prefers-reduced-motion`.
6. **Charts are token-driven**: `core/chart-theme.js` reads the CSS variables at render time (primary = accent, rose `#E58AA0`, muted wine `#6F2230`, warm greys; profit = green, loss = danger).

## Analytics Phase — Reports & Dashboard

1. **One file per chart**: every chart lives in `features/reports/charts/` with a `meta` + `render(card, ctx)` contract. `catalog.js` is the only registry, so the reports page, dashboard and role filtering stay in sync.
2. **Demo data is isolated, never mixed into stores**: `core/demo-data.js` generates 60 days of seeded records (sales, services, parcels, orders, expenses, products, customers, suppliers) into `localStorage` under `sb_demo_v1`, all tagged `isDemo: true`. Only `report-context.js` merges real + demo arrays for analytics. “Remove demo data” deletes just that key, so real records are untouched even if the user is mid-session.
3. **dailyStats summaries with signatures**: `report-context.js` builds a 400-day per-day summary (revenue, COGS, expenses, cash in/out, open/close/high/low) once per data signature and caches it in memory + `localStorage` (`sb_daily_stats_v1`). Range/compare changes slice the cached days instead of re-scanning every collection; contexts are memoised (LRU 12) and invalidated on `shopdesk:data-changed`.
4. **Range changes are debounced twice**: the range bar debounces custom dates/toggles (220ms) and rebuilds on `requestAnimationFrame`, so rapid chip taps never stack chart renders.
5. **Reference lines are local plugins, not CDN plugins**: zero line, Pareto 80%, ABC 70/90%, today line, candlesticks and waterfall connectors are hand-written `afterDatasetsDraw` plugins in `reference-lines.js`. This keeps a single pinned Chart.js 4.4.1 dependency and offline/PWA safety.
6. **Candlesticks without a financial plugin**: a hidden line dataset fixes the scale and a custom plugin draws wick + body per day/week; daily/weekly toggle appears only in candle mode.
7. **Long ranges collapse to weeks**: Daily P&L switches to weekly buckets above 60 days and category revenue switches to weekly buckets between 15–120 days, keeping bars tappable on phones.
8. **HTML charts still export PNG**: Gantt and heatmap draw no canvas, so their PNG action renders a token-styled table snapshot from the same CSV rows instead of failing.
9. **Role-aware analytics**: financial charts (`daily-pnl`, `revenue-expense-profit`, `waterfall`, `abc-analysis`, product-profit Pareto) are `ownerOnly`; managers see revenue, sales, service and logistics analytics, and the Net P&L KPI is removed from their row.
10. **Theme flips re-render charts**: `setTheme()` dispatches `shopdesk:theme-changed`; open Reports/Dashboard views rebuild charts because Chart.js bakes token colours at construction time.
11. **Dashboard reuses report charts**: `features/dashboard/dashboard.js` pulls specific chart ids from the catalog instead of duplicating chart code, plus a “Needs attention” list (overdue services, late parcels, waiting orders).

## Premium Polish — Calm Density & Liquid Glass Navigation

1. **Zoom-out typography**: the whole app moved to a shared ramp (`--font-body: 14px`, page titles 18px, stats 19px, section titles 13px). Feature pages previously hardcoded 20–24px titles and 22–24px stat values inline; those now inherit `base.css` or use `--font-*` tokens, so every screen reads at the same scale.
2. **4px spacing grid + 1320px canvas**: `--space-1…8`, `--sidebar-w: 236px`, `--header-h: 56px` and a capped content column replace the wide, oversized paddings. Desktop controls are 34–36px tall; mobile keeps 44px tap targets.
3. **No hover zoom**: `scale()`/`translateY()` hover effects were removed from buttons, quick stats and action tiles; hover now changes tint, border, or shadow only. Press feedback stays at `scale(0.985)`.
4. **PhonePe-style action dock**: the dashboard home leads with an 8-tile icon grid (service, sale, stock, parcel, orders, customers, reports, settings) in one compact glass card, instead of a large “Quick actions” card at the bottom. Tiles are permission-filtered per role and collapse to 4-up on phones.
5. **Apple liquid-glass bottom nav**: the mobile nav is now a floating pill (`left/right: 12px`, 24px radius, 26px blur, rim + soft shadow, `env(safe-area-inset-bottom)`) with a soft accent capsule behind the active icon and a raised centre action. Content reserves bottom space so the nav never covers rows; the nav only exists on mobile.
6. **One component set everywhere**: added `.page-header`, `.stat-grid`, `.toolbar`, `.modal-overlay`/`.modal-card`, `.form-grid`, `.table-wrap` and shared table/modal styles. Feature files were normalised to these classes, removing duplicated inline flex/padding/modal CSS.
7. **Charts follow the same scale**: KPI/chart cards were tightened (12px padding, 19px KPI values, 11px section eyebrows) and their hover lift removed so analytics matches the rest of the app.
