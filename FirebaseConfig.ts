import { getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBw-zDrbGXmn8OI0xaKpG67MBww_CQyEPQ",
  authDomain: "alert-now-v2-app.firebaseapp.com",
  projectId: "alert-now-v2-app",
  storageBucket: "alert-now-v2-app.firebasestorage.app",
  messagingSenderId: "824049410237",
  appId: "1:824049410237:web:dadef3acd232e9049217d4",
  measurementId: "G-WFS8WHKV1B"
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app);