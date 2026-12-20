import { auth, db } from "./firebase.js";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
export const loginGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
export const logout = () => signOut(auth);
async function ensureProfile(user) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data();
  const p = { name: user.displayName || "Người chơi", email: user.email || "", eloOnline: 1000, eloAI: 1000, games: 0, createdAt: serverTimestamp() };
  await setDoc(ref, p);
  return p;
}
export function watchAuth(cb) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) return cb(null, null);
    try { cb(user, await ensureProfile(user)); }
    catch (e) { console.error(e); cb(user, { name: user.displayName || "Người chơi" }); }
  });
}
