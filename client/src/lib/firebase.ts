import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "shyam-yatra-e89bd.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: "shyam-yatra-e89bd.firebasestorage.app",
  messagingSenderId: "390317945906",
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: "G-43MPG9XWKF"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export function signOut() {
  return firebaseSignOut(auth);
}
