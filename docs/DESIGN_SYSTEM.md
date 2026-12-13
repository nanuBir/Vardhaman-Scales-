# Vardhaman Scales — Design System

> Theme: **iPhone Pro deep burgundy / wine red** finish — dark maroon body, glowing red edge
> highlights, liquid glass surfaces, calm minimal layout.
> Every color lives in `styles/tokens.css`. Feature files must never hardcode a hex value.

---

## 1. Color tokens

### Light mode (`:root`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F7F3F4` | Page background (very light warm rose-grey) |
| `--surface` | `rgba(255,255,255,0.66)` | Liquid glass surfaces |
| `--surface-2` | `#EFE8EA` | Secondary chips, hover fills |
| `--glass-border` | `rgba(255,255,255,0.60)` | 1px glass border |
| `--glass-rim` | `inset 0 1px 0 rgba(255,255,255,0.65)` | Glowing rim light (top edge) |
| `--text` | `#191013` | Primary text — 17.2:1 on `--bg` |
| `--text-muted` | `#6B595D` | Secondary text — 5.8:1 on `--bg` |
| `--accent` | `#8E2F3F` | Brand accent (deep burgundy) |
| `--accent-hover` | `#A33A4C` | Hover |
| `--accent-pressed` | `#6F2230` | Pressed / gradient end |
| `--accent-ink` | `#8E2F3F` | Accent-colored **text** (7.2:1 on `--bg`) |
| `--accent-soft` | `rgba(142,47,63,0.10)` | Tinted backgrounds, chips, nav pill |
| `--accent-glow` | `rgba(214,69,88,0.30)` | Soft glow / button shadow |
| `--accent-rim` | `rgba(214,69,88,0.20)` | Inner rim light |

### Dark mode (`[data-theme="dark"]`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#12080A` | Near-black with red undertone |
| `--bg-elevated` | `#1E0F13` | Raised solid surfaces |
| `--surface` | `rgba(48,18,24,0.58)` | Liquid glass |
| `--surface-2` | `#2A141A` | Secondary fills |
| `--glass-border` | `rgba(255,150,165,0.18)` | 1px glass border |
| `--glass-rim` | `inset 0 1px 0 rgba(255,150,165,0.22)` | Glowing rim light |
| `--text` | `#F7ECEE` | Primary text — 17.1:1 on `--bg` |
| `--text-muted` | `#B79CA2` | Secondary text — 7.8:1 on `--bg`, 6.8:1 on cards |
| `--accent` | `#C2415A` | Brand accent |
| `--accent-hover` | `#D9546C` | Hover |
| `--accent-pressed` | `#9E2F45` | Pressed / gradient end |
| `--accent-ink` | `#E4697F` | Accent **text** — 6.2:1 on bg, 5.5:1 on cards |
| `--accent-soft` | `rgba(194,65,90,0.16)` | Tinted backgrounds, chips |
| `--accent-glow` | `rgba(255,90,110,0.32)` | Glow / shadows |
| `--accent-rim` | `rgba(255,150,165,0.28)` | Inner rim light |

### Status colors — always semantic, never the accent

| Tone | Light fill/icon | Light text (`-ink`) | Dark fill/icon | Dark text (`-ink`) |
|---|---|---|---|---|
| Success | `#2E7D32` | `#2E7D32` | `#43A047` | `#6FD37A` |
| Warning | `#ED6C02` | `#8A4B00` | `#FFA726` | `#FFC46B` |
| Danger | `#D13438` | `#B02A2F` | `#FF6B6B` | `#FF9A9A` |
| Info | `#0288D1` | `#01689E` | `#29B6F6` | `#7FD4FF` |

**Why `-ink` tokens?** The base status colors are tuned for fills, borders and icons. Text on a
soft tint or on glass uses the darker/lighter `-ink` variant so it clears WCAG AA (4.5:1).
Danger is intentionally a **crimson/red that is not the burgundy accent** and destructive actions
are **outlined** (`.btn-danger`), so they can never be confused with a primary button.

---

## 1a. Scale, spacing & motion

The app is intentionally **compact and calm** — a data tool, not a zoomed-in marketing page.

| Token | Value | Use |
|---|---|---|
| `--font-body` | `14px` | Base body text |
| `--font-page-title` | `18px` | Page and section page titles |
| `--font-hero` | `22px` | Dashboard greeting / auth brand |
| `--font-section-title` | `13px` | Card section headings |
| `--font-stat` | `19px` | Big numbers in KPI/stat cards |
| `--font-small` | `12px` | Captions, table meta |
| `--font-tiny` | `10.5px` | Eyebrows, uppercase labels |
| `--radius-sm` | `8px` | Buttons, inputs, nav items |
| `--radius` | `12px` | Cards, chart cards |
| `--radius-lg` | `18px` | Modals, drawers |
| `--radius-xl` | `24px` | Floating bottom nav |
| `--space-1…8` | `4…40px` | 4px spacing grid |

Rules:

1. **No hover zoom.** Hover changes tint, border or shadow — never `scale()` or `translateY()` on cards. Press states may scale to `0.985`.
2. **Hairline borders + soft shadow.** Glass cards use `--glass-rim` plus one low-opacity shadow; elevation comes from blur and rim light, not heavy drop shadows.
3. **One type ramp.** Page titles are 18px, stats 19px, body 14px. Feature files inherit from `base.css` or use `--font-*` tokens.
4. **Content canvas** is capped at `1320px` with `28px` side padding on desktop and `14px` on phones, so wide screens breathe instead of stretching edge to edge.
5. **Motion** uses `--transition` (160ms) for state and `--ease-out` (260ms) for surfaces; everything collapses under `prefers-reduced-motion`.
6. **Tables** are 13px with 9–10px vertical cell padding and uppercase 10.5px headers; empty rows use the centered `td[colspan]` style.

## 2. Liquid glass + glowing rim light

`.glass` (used by the top header, side panel, mobile header, bottom nav, modals and bottom sheets):

```css
background: var(--surface);
backdrop-filter: blur(20px) saturate(160%);
border: 1px solid var(--glass-border);
box-shadow: var(--glass-rim), var(--glass-glow);
```

* Card and section surfaces reuse the same rim + glow tokens (`styles/components.css`).
* `@supports not (backdrop-filter …)` falls back to `--surface-solid` so text never sits on a
  transparent hole.
* Dense data tables stay on solid surfaces for readability.

## 3. Background aura

`styles/background.css` renders three large blurred blobs (deep wine `#4A1520` → burgundy
`#8E2F3F`) drifting slowly behind the app (`.bg-aura`). They are driven by `--blob-1/2/3` and
`--blob-blur`, sit at `z-index: 0` with `.app-container { z-index: 1 }`, and stop animating under
`prefers-reduced-motion: reduce`.

## 4. Buttons

| Class | Style |
|---|---|
| `.btn` | Neutral glass button: `--surface-2`, 1px `--glass-border`, 44px min height |
| `.btn-primary` | Gradient `--accent-hover → --accent-pressed` (dark: `--accent → --accent-pressed`), `--accent-glow` shadow; hover brightens (`--btn-hover-brightness`) + lifts 1px; press scales to `0.97` |
| `.btn-danger` | Transparent with 1px `--danger` border and `--danger-ink` text; hover fills with `--danger-soft` + `--danger-ring` |
| `.btn-ghost` | Transparent, muted text; hover tints with `--accent-soft` |

**Dark-mode gradient note:** white labels on `--accent-hover` (`#D9546C`) measure 3.9:1, below AA.
The dark gradient therefore starts at `--accent` (`#C2415A`, 5.0:1) and hover conveys the
"brighten" with glow + lift instead of a lighter fill.

## 5. Accent usage map

| Element | Token |
|---|---|
| Links, brand wordmark, stat numbers | `--accent-ink` |
| Active sidebar nav pill | `--accent-soft` bg + `--accent-ink` text + glowing left bar |
| Active bottom-nav item | `--accent-ink` |
| Center FAB | `--btn-primary-bg` gradient + `--accent-glow` |
| Icon tiles | `--accent-soft` bg, `--accent-ink` icon |
| Input focus ring | `--accent` border + `--focus-ring` 3px halo |
| Keyboard focus (`:focus-visible`) | `--accent` outline |
| Text selection | `--accent` bg + `--text-on-accent` |
| Progress bar | `--accent-soft` track → `--accent` fill + glow |
| Switch (on) | `--accent` + `--accent-glow` |
| Chips (active) | `--accent-soft` + `--accent-ink` |
| Badges | `.badge-accent`, `.badge-success`, `.badge-warning`, `.badge-danger`, `.badge-info` |

## 6. Charts

`core/chart-theme.js` reads tokens at runtime (`getChartTheme()`, `applyChartDefaults()`).

| Series | Token |
|---|---|
| Primary | `--chart-1` = accent |
| Secondary | `--chart-2` = rose `#E58AA0` |
| Third | `--chart-3` = muted wine `#6F2230` |
| Fourth / fifth | `--chart-4` `#8A7A7E`, `--chart-5` `#B79CA2` (warm greys) |
| Profit | `--chart-profit` = success green |
| Loss | `--chart-loss` = danger |
| Grid / ticks | `--chart-grid`, `--chart-text` |

## 7. Accessibility (WCAG AA verified)

| Combination | Ratio |
|---|---|
| Light: white on `--accent` | 7.99:1 |
| Light: white on `--accent-hover` | 6.43:1 |
| Light: `--accent-ink` on `--bg` | 7.15:1 |
| Light: `--text-muted` on `--bg` | 5.71:1 |
| Light: `--danger-ink` on `--bg` | 5.84:1 |
| Dark: white on `--accent` | 5.00:1 |
| Dark: `--accent-ink` on `--bg` | 6.22:1 |
| Dark: `--accent-ink` on `--surface-2` | 5.46:1 |
| Dark: `--text-muted` on `--bg` | 7.79:1 |

* Desktop controls sit at 34–36px (compact, pro density); touch controls (`.mobile-nav-item`, 44px) keep a comfortable tap area.
* Motion respects `prefers-reduced-motion`.
* Status is never conveyed by color alone — every badge has a text label.

## 8. Files

```
styles/tokens.css       all design tokens (light + dark)
styles/base.css         reset, typography, selection, focus, scrollbar
styles/background.css   drifting burgundy aura blobs
styles/glass.css        .glass surface + fallback
styles/layout.css       sidebar, headers, nav pill, bottom nav, FAB
styles/components.css   buttons, cards, page headers, tables, badges, forms, modals, switch
features/dashboard/dashboard.css  dashboard hero, PhonePe-style action dock, attention list
styles/print.css        print-only black & white rules
core/theme.js           light/dark switch + meta theme-color sync
core/chart-theme.js     Chart.js palette from tokens
```

## 9. Analytics & Charts

The Reports and Dashboard screens share one component set, so charts never drift apart.

### Structure
```
features/reports/charts/
├── chart-utils.js        date/money helpers, CSV, tooltips, colour helpers
├── report-context.js     merges stores + demo data, builds & caches dailyStats
├── chart-card.js         card shell: info tooltip, fullscreen, PNG/CSV, skeleton/empty
├── reference-lines.js    local Chart.js plugins (zero line, today, 80%, candles, waterfall)
├── sparkline.js          SVG sparkline for KPI cards
├── kpi-row.js            animated KPI cards with change arrows
├── range-bar.js          sticky 7D/30D/90D/1Y/Custom + compare toggle
├── catalog.js            grouped chart registry + role filtering
└── <one file per chart>
```

### Chart card anatomy
1. Title + `i` info tooltip (plain-language explanation of the metric).
2. Filter row (optional): engineer/status, partner, bars/candles, etc.
3. Chart body: 280–330px canvas by default; hand-written HTML/SVG charts grow naturally.
4. Extra strip (optional): P&L summary numbers, legend.
5. Footer: range, row counts and method notes.
6. Actions: `PNG`, `CSV`, fullscreen (Esc closes).

### Visual rules
* Every chart reads colours from `getChartTheme()` (tokens only) and re-renders on `shopdesk:theme-changed`.
* Burgundy palette: accent → rose → muted wine → warm grey; profit green / loss red are reserved for P&L, aging and waterfalls.
* Cards are glass surfaces (`.chart-card`) on the same tokens as `.card`, with `backdrop-filter` and the standard rim/glow.
* KPI cards use `--success-ink` / `--danger-ink` for changes (never raw green/red text).
* Gantt bars choose black or white label text via `readableTextColor()` so amber/blue bars stay readable.
* All grids are `minmax(min(100%, …), 1fr)`; nothing can force horizontal page scroll. Gantt and heatmap scroll inside their own containers with sticky row labels.

### States & motion
* Skeleton shimmer while a range is loading, then Chart.js grow/draw animation (750ms).
* Every chart has an explicit empty state with a next step (“load demo data / widen range”).
* KPI numbers count up; `prefers-reduced-motion` disables shimmer, count-up and hover lifts.

### Export behaviour
* Canvas charts export the exact rendered canvas as PNG.
* Gantt/heatmap (HTML charts) have no canvas, so PNG exports a clean table snapshot of the same CSV data (title, period, rows) — useful for WhatsApp sharing.
* CSV always matches the chart’s underlying rows, including hidden “Others” buckets.

### Adding a chart
1. Create `features/reports/charts/my-chart.js` exporting `meta` (`id`, `title`, `sub`, `info`, `group`, `height`, `wide`, `ownerOnly`) and `render(card, ctx)`.
2. Use `card.createChart(config, csv)` for Chart.js or `card.setCustom(html, binder, csv)` for HTML/SVG.
3. Register it in `catalog.js`; the reports page, dashboard picker and role filtering pick it up automatically.
