# Vardhaman Scales — Offline Shop Management App

Service Center + Inventory + Sales + Parcels management system designed for small retail and repair shops in India. Built with modular vanilla JavaScript (ES modules), a deep burgundy / wine-red liquid-glass design system (tokens in `styles/tokens.css`, see `docs/DESIGN_SYSTEM.md`), and Firebase backend.

## 1. Setup & Deployment (GitHub Pages)
1. **GitHub Repository**: Push this repository to GitHub under your repository (e.g. `Vardhaman-Scales-`).
2. **GitHub Pages**: Go to repository Settings -> Pages -> set source branch to `main` and root `/`. Your live URL will be `https://<username>.github.io/<repo-name>/`.

## 2. Firebase Configuration
1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password provider).
3. Enable **Cloud Firestore**.
4. Deploy the provided `firestore.rules` and `firestore.indexes.json` in your Firebase console.

## 3. Scheduled Firestore Backups in Google Cloud
To enable automated daily backups of your Firestore database:
1. Open Google Cloud Console linked to your Firebase project.
2. Go to **Firestore** -> **Import/Export**.
3. Set up a Cloud Scheduler job to run `gcloud firestore export gs://<your-backup-bucket-name>`.

## 4. Configuration & Shop Phone
- Go to **Settings** in the app (Owner only) to update shop name, phone number, address, GSTIN, and UPI ID. These update automatically across all thermal labels, invoices, customer slips, and WhatsApp templates.
