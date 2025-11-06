import jwt from 'jsonwebtoken';
import admin from 'firebase-admin';
import { readFileSync } from 'fs';

const SECRET_KEY = 'appasecret';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    // Option 1: Use service account from environment variable (recommended for production)
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    
    if (serviceAccountPath) {
      // Load from file path
      const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin initialized with service account file');
    } else if (serviceAccountJson) {
      // Load from JSON string
      const serviceAccount = JSON.parse(serviceAccountJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin initialized with service account JSON');
    } else {
      // Option 2: Use application default credentials (for development/local)
      // Make sure you've set GOOGLE_APPLICATION_CREDENTIALS environment variable
      // or run: gcloud auth application-default login
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      console.log('Firebase Admin initialized with application default credentials');
    }
  } catch (error) {
    console.warn('Firebase Admin initialization failed, falling back to JWT verification:', error);
    console.warn('To enable Firebase token verification, set up one of:');
    console.warn('  1. FIREBASE_SERVICE_ACCOUNT_PATH environment variable (path to service account JSON file)');
    console.warn('  2. FIREBASE_SERVICE_ACCOUNT_JSON environment variable (service account JSON as string)');
    console.warn('  3. GOOGLE_APPLICATION_CREDENTIALS for application default credentials');
  }
}

export const signToken = (payload): string => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '10h' });
};

/**
 * Verify Firebase ID token
 * @param token - Firebase ID token from the client
 * @returns Decoded token with user info, or null if invalid
 */
export const verifyToken = async (token: string): Promise<any> => {
  if (!token) {
    return null;
  }

  // First, try to verify as Firebase ID token
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      fullName: decodedToken.name,
      email_verified: decodedToken.email_verified,
      firebase: true,
    };
  } catch (firebaseError) {
    // If Firebase verification fails, fall back to JWT verification for backward compatibility
    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      return decoded;
    } catch (jwtError) {
      console.warn('Token verification failed:', { firebaseError, jwtError });
      return null;
    }
  }
};
