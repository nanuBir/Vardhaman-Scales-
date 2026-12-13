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
