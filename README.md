# Vardhaman Scales — Offline Shop Management App

Service Center + Inventory + Sales + Parcels management system designed for small shops in India. Built with modular vanilla JavaScript (ES modules), CSS tokens with Claude AI warm minimal aesthetic and liquid glass effects, and Firebase backend.

## Architecture & Features
- **Frontend**: Pure HTML, CSS, vanilla JS ES modules, hash-based routing.
- **Backend**: Firebase Firestore & Auth.
- **Design System**: Claude AI warm palette (`#FAF9F5` light, `#1F1E1D` dark), liquid glass (`backdrop-filter`), swipe-style mobile navigation and Claude-style desktop side panel.
- **PWA**: Installable, offline shell caching via service worker.

## Phase 1 Completed
- Repository structure & core decisions documentation (`docs/DECISIONS.md`, `docs/FIRESTORE_SCHEMA.md`).
- CSS design system tokens (`tokens.css`, `base.css`, `layout.css`, `components.css`, `glass.css`, `print.css`).
- Core modules (`firebase.js`, `state.js`, `theme.js`, `router.js`, `ui.js`, `utils.js`, `print.js`, `scanner.js`, `permissions.js`).
- PWA shell (`manifest.json`, `sw.js`, `index.html`).
