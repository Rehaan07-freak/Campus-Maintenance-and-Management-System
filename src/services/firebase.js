// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCVGZiMn8QuDarIthfhYmAw4cPRNW5XABs",
  authDomain: "project-vnr-bebc0.firebaseapp.com",
  projectId: "project-vnr-bebc0",
  storageBucket: "project-vnr-bebc0.firebasestorage.app",
  messagingSenderId: "995987625023",
  appId: "1:995987625023:web:565053ed95b66faead948a",
  measurementId: "G-QDG10W3L66"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication only (Database and Storage not available yet)
export const auth = getAuth(app);

export default app;
