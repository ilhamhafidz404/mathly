import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBcCwKi4Pzfosamjd-GnIQD3LD_c-JiLig",
  authDomain: "appmathlyquiz-8b7f2.firebaseapp.com",
  projectId: "appmathlyquiz-8b7f2",
  storageBucket: "appmathlyquiz-8b7f2.firebasestorage.app",
  messagingSenderId: "744552790636",
  appId: "1:744552790636:web:9712bb6080a47764093649",
  measurementId: "G-R5CLP64CSG"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);