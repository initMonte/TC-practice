import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User as FirebaseUser } from 'firebase/auth';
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

  const logout = async (): Promise<void> => {
    try {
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
