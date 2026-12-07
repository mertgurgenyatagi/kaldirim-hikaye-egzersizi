import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js';
import config from './firebase-config.js';
import { createStore } from './store.js';
import { start } from './app.js';

start(createStore({
  initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut,
  getFirestore, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch,
}, config));
