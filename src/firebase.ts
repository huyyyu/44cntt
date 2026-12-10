import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyBrP3Roeu8CRwTa9HcpZjZjMkzg3Mrs5Nk',
  authDomain: 'hoaulis.firebaseapp.com',
  projectId: 'hoaulis',
  storageBucket: 'hoaulis.firebasestorage.app',
  messagingSenderId: '767330746089',
  appId: '1:767330746089:web:31f07b08b947d17f873a78',
  measurementId: 'G-K0ZY6KGHB6',
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
