import { db } from "./firebase.js";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const ref = (c) => doc(db, "rooms", c);
const gen = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random() * 32 | 0]).join("");
export async function createRoom(user, name, color, time, want) {
  let code = want;
  for (let i = 0; i < 5; i++) { if (!(await getDoc(ref(code))).exists()) break; code = gen(); }
  await setDoc(ref(code), { hostUid: user.uid, hostName: name, hostColor: color, time, guestUid: null, guestName: null, status: "waiting", moves: [], reason: "", createdAt: serverTimestamp() });
  return code;
}
export async function joinRoom(code, user, name) {
  const snap = await getDoc(ref(code));
  if (!snap.exists()) throw new Error("Không có phòng này");
  const d = snap.data();
  if (d.hostUid === user.uid) throw new Error("Đây là phòng của chính bạn");
  if (d.status !== "waiting" || d.guestUid) throw new Error("Phòng đã đủ người");
  await updateDoc(ref(code), { guestUid: user.uid, guestName: name, status: "playing" });
  return d;
}
export const watchRoom = (code, cb) => onSnapshot(ref(code), (s) => cb(s.exists() ? s.data() : null));
export const sendMoves = (code, hist) => updateDoc(ref(code), { moves: hist });
export const finishRoom = (code, reason) => updateDoc(ref(code), { status: "finished", reason });
export const cancelRoom = (code) => deleteDoc(ref(code));
