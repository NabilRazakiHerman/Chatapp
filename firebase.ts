import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import {
  getAuth,
  // Tambahkan fungsi untuk Email/Password
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged,
} from "firebase/auth";

// Tambahkan import untuk Firebase Storage (untuk Upload Gambar)
import { getStorage } from "firebase/storage"; 

const firebaseConfig = {
  // Nilai Konfigurasi Anda sudah dimasukkan di sini
  apiKey: "AIzaSyB2CvbINPm5br6lAmNLXwxKWqBlT0EnjS0", 
  authDomain: "chatapp-537de.firebaseapp.com", 
  projectId: "chatapp-537de", 
  storageBucket: "chatapp-537de.firebasestorage.app", 
  messagingSenderId: "177002555116", 
  appId: "1:177002555116:web:d25600a150e2812d0ce7c9" 
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); // <<< INISIALISASI STORAGE

export const messagesCollection = 
  collection(db, "messages") as 
  CollectionReference<DocumentData>;

export {
  auth,
  db,
  storage, // <<< EKSPOR STORAGE
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  // EKSPOR FUNGSI AUTENTIKASI BARU
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged,
  // signInAnonymously dihilangkan karena sudah menggunakan Email/Password
};