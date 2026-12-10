// ============================================================
// Конфигурация Firebase
// Замените значения на свои из Firebase Console:
// Project settings → Your apps → SDK setup and configuration
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCC-2CnuPukhioKzUc0qiLyaG_TEEk2rr0",
  authDomain: "kursach-dd7b9.firebaseapp.com",
  projectId: "kursach-dd7b9",
  storageBucket: "kursach-dd7b9.firebasestorage.app",
  messagingSenderId: "438904879033",
  appId: "1:438904879033:web:322a218338a817c2ff2868",
  measurementId: "G-Q6SWM490XG"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Email администратора — создайте вручную в
// Firebase Console → Authentication → Users → Add user
export const ADMIN_EMAIL = "awe.vodolagin@gmail.com";