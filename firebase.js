import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app = initializeApp({
  apiKey: "AIzaSyDr3aFzwsLtFq74SMjb-5e35YsBNKqbuq0",
  authDomain: "buoi-chess.firebaseapp.com",
  projectId: "buoi-chess",
  storageBucket: "buoi-chess.firebasestorage.app",
  messagingSenderId: "105562593987",
  appId: "1:105562593987:web:9ae6d9d3de01f2d37d2076"
});
export const auth = getAuth(app);
export const db = getFirestore(app);
