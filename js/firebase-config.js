const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBQJzy2s7fs1K6f9Ai2cQ-Hdvm4kJ7b6Ls",
  authDomain: "jelajah-bandung.firebaseapp.com",
  projectId: "jelajah-bandung",
  storageBucket: "jelajah-bandung.firebasestorage.app",
  messagingSenderId: "990175241583",
  appId: "1:990175241583:web:5d7910205a2f493b1fb49a"
};

const FB_SIAP = !FIREBASE_CONFIG.apiKey.startsWith("ISI_");
let auth = null, db = null;
if (FB_SIAP && window.firebase) {
  firebase.initializeApp(FIREBASE_CONFIG);
  auth = firebase.auth();
  db = firebase.firestore();
}
