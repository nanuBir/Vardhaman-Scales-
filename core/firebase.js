// Firebase Initialization & Core Helpers
// Modular Firebase v10+ CDN imports can be wired up here or configured via settings.
export const firebaseConfig = {
  apiKey: localStorage.getItem("sb_firebase_apiKey") || "",
  authDomain: localStorage.getItem("sb_firebase_authDomain") || "",
  projectId: localStorage.getItem("sb_firebase_projectId") || "",
  storageBucket: localStorage.getItem("sb_firebase_storageBucket") || "",
  messagingSenderId: localStorage.getItem("sb_firebase_messagingSenderId") || "",
  appId: localStorage.getItem("sb_firebase_appId") || ""
};

export function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}
