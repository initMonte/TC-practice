import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, signInWithCredential, User as FirebaseUser, GoogleAuthProvider } from 'firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth } from '../../config/firebase';
import { CONTEXT_KEY_TOKEN, CONTEXT_KEY_USER } from '../../consts/contextKeys';

interface User {
  id: string;
  email: string;
  fullName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  checkTokenValidity: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);



interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!token && !!user;

  // Convert Firebase user to app User format
  const convertFirebaseUser = (firebaseUser: FirebaseUser): User => {
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      fullName: firebaseUser.displayName || undefined,
    };
  };

  // Verificar si el token está vencido
  const checkTokenValidity = async (): Promise<boolean> => {
    try {
      const storedToken = await AsyncStorage.getItem(CONTEXT_KEY_TOKEN);
      const storedUser = await AsyncStorage.getItem(CONTEXT_KEY_USER);

      console.log('storedToken', storedToken);
      console.log('storedUser', storedUser);
      
      if (!storedToken || !storedUser) {
        return false;
      }

      // Verificar que el token de Firebase sea válido
      const currentUser = auth.currentUser;
      if (currentUser) {
        try {
          const freshToken = await currentUser.getIdToken();
          setToken(freshToken);
          setUser(JSON.parse(storedUser));
          return true;
        } catch (error) {
          // Token inválido, limpiar
          await AsyncStorage.removeItem(CONTEXT_KEY_TOKEN);
          await AsyncStorage.removeItem(CONTEXT_KEY_USER);
          return false;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Error checking token validity:', error);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    
    try {
      // Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      const idToken = await firebaseUser.getIdToken();
      
      // Convert to app User format
      const userData = convertFirebaseUser(firebaseUser);
      
      // Guardar en AsyncStorage
      await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, idToken);
      await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
      
      setToken(idToken);
      setUser(userData);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    setIsLoading(true);
    
    try {
      // Check if Google Play Services are available
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      const signInResult = await GoogleSignin.signIn();
      // Handle different response structures
      const idToken = (signInResult as any).data?.idToken || (signInResult as any).idToken;
      
      if (!idToken) {
        throw new Error('No se pudo obtener el token de Google');
      }
      
      // Create a Google credential with the token
      const googleCredential = GoogleAuthProvider.credential(idToken);
      
      // Sign in with the credential
      const userCredential = await signInWithCredential(auth, googleCredential);
      const firebaseUser = userCredential.user;
      const firebaseIdToken = await firebaseUser.getIdToken();
      
      // Convert to app User format
      const userData = convertFirebaseUser(firebaseUser);
      
      // Guardar en AsyncStorage
      await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, firebaseIdToken);
      await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
      
      setToken(firebaseIdToken);
      setUser(userData);
    } catch (error: any) {
      console.error('Google Sign-In error:', error);
      
      // Handle specific Google Sign-In errors
      if (error.code === 'sign_in_cancelled') {
        throw new Error('Inicio de sesión cancelado');
      } else if (error.code === 'in_progress') {
        throw new Error('Ya hay un inicio de sesión en progreso');
      } else if (error.code === 'play_services_not_available') {
        throw new Error('Google Play Services no disponible');
      } else if (error.code === 'DEVELOPER_ERROR' || error.message?.includes('DEVELOPER_ERROR')) {
        throw new Error('Error de configuración. Verifica que el SHA-1 esté agregado en Firebase Console. SHA-1 del app: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25');
      }
      
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // Sign out from Google Sign-In if signed in
      try {
        const currentUser = await GoogleSignin.getCurrentUser();
        if (currentUser) {
          await GoogleSignin.signOut();
        }
      } catch (error) {
        // Ignore errors if not signed in with Google
      }
      
      await signOut(auth);
      await AsyncStorage.removeItem(CONTEXT_KEY_TOKEN);
      await AsyncStorage.removeItem(CONTEXT_KEY_USER);
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setIsLoading(true);
      try {
        if (firebaseUser) {
          const idToken = await firebaseUser.getIdToken();
          const userData = convertFirebaseUser(firebaseUser);
          
          // Guardar en AsyncStorage
          await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, idToken);
          await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
          
          setToken(idToken);
          setUser(userData);
        } else {
          // User signed out
          await AsyncStorage.removeItem(CONTEXT_KEY_TOKEN);
          await AsyncStorage.removeItem(CONTEXT_KEY_USER);
          setToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth state change error:', error);
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    loginWithGoogle,
    logout,
    checkTokenValidity,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
