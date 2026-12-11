// Firebase Initialization & Core Helpers
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Load from localStorage or defaults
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

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured()) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.warn("Firebase initialization error:", e);
  }
}

export { app, auth, db };
