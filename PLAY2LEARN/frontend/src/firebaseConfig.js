import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAIps9Ozeak4CRgNXXLT_97tGs1nsKgKTE",
  authDomain: "play2learn-d666f.firebaseapp.com",
  projectId: "play2learn-d666f",
  storageBucket: "play2learn-d666f.appspot.com", // ✅ FIXED
  messagingSenderId: "975951090540",
  appId: "1:975951090540:web:a105bd57d5ec2722421949"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();