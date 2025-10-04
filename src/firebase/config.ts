import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAC44eZe_6Fx4EEME_zGNbKpDBsB55hm5Q",
  authDomain: "cricketquiz-dafc5.firebaseapp.com",
  projectId: "cricketquiz-dafc5",
  //storageBucket: "cricketquiz-dafc5.firebasestorage.app",
  storageBucket: "cricketquiz-dafc5.appspot.com",
  messagingSenderId: "341528619189",
  appId: "1:341528619189:web:826b881361bdac556cb6fc",
  measurementId: "G-CPY1L03PP7",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
