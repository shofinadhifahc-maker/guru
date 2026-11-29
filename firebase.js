
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getDatabase,
    ref,
    set,
    get,
    update,
    remove,
    push,
    onValue
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCCa4ABuvxZKj5ft0BPlSah6h3k-sA2QlY",
    authDomain: "tkat-at-taufiqiyah.firebaseapp.com",
    databaseURL: "https://tkat-at-taufiqiyah-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "tkat-at-taufiqiyah",
    storageBucket: "tkat-at-taufiqiyah.firebasestorage.app",
    messagingSenderId: "510353237868",
    appId: "1:510353237868:web:57c046b68a5d1f0959b549",
    measurementId: "G-MRB1Y4HHXN"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

export {
    db,
    auth,
    ref,
    set,
    get,
    update,
    remove,
    push,
    onValue,
    signInWithEmailAndPassword,
    signOut
};
