import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';

// Firebase configuration from google-services.json
const firebaseConfig = {
  apiKey: 'AIzaSyB9Sqe91BEFiG8XZBwOz5RYo3AejzjjN_0',
  projectId: 'tc-practica',
  storageBucket: 'tc-practica.firebasestorage.app',
  appId: '1:866990639633:android:4aa3c078a691fbf8a13fb0',
  // These are typically not needed for React Native with google-services.json
  // but included for completeness
  authDomain: 'tc-practica.firebaseapp.com',
  messagingSenderId: '866990639633',
};

// Initialize Firebase only if it hasn't been initialized yet
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Firebase Auth
export const auth: Auth = getAuth(app);

export default app;

