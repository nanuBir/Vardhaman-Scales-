# Architectural & Product Decisions (Vardhaman Scales)

## Phase 1 Decisions
1. **Vanilla ES Modules & CDN Integration**: To support deployment on GitHub Pages without heavy Node build steps (suitable for editing/running via Termux or web), all modules are pure ES modules loaded via CDN (Firebase v10, Tailwind/Lucide icons, Chart.js, etc.).
2. **Hash-Based Router**: Using `#/route` allows seamless client-side routing on GitHub Pages without requiring server-side fallback rewrites.
3. **Liquid Glass & Claude AI Aesthetic**: Implemented soft warm color palette (`#FAF9F5` light, `#1F1E1D` dark), translucent surfaces with `backdrop-filter: blur(20px)`, generous spacing, and responsive layout (swipe-style bottom nav + top header on mobile, collapsible Claude-style sidebar on desktop).
4. **PWA Support**: Added `manifest.json` and service worker (`sw.js`) for offline caching and installability on Android devices.
