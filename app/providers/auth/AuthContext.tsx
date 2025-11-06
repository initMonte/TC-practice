import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { CONTEXT_KEY_TOKEN, CONTEXT_KEY_USER } from '../../consts/contextKeys';

interface User {
  id: string;
  email: string;
  fullName?: string;
  displayName?: string;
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

  // Convert Firebase user to our User type
  const firebaseUserToUser = (firebaseUser: FirebaseAuthTypes.User): User => {
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      fullName: firebaseUser.displayName || undefined,
      displayName: firebaseUser.displayName || undefined,
    };
  };

  // Check if user is already authenticated
  const checkTokenValidity = async (): Promise<boolean> => {
    try {
      const currentUser = auth().currentUser;
      
      if (currentUser) {
        // Get fresh ID token
        const idToken = await currentUser.getIdToken();
        const userData = firebaseUserToUser(currentUser);
        
        // Save to AsyncStorage for Apollo client
        await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, idToken);
        await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
        
        setToken(idToken);
        setUser(userData);
        return true;
      }

      // Check AsyncStorage as fallback
      const storedToken = await AsyncStorage.getItem(CONTEXT_KEY_TOKEN);
      const storedUser = await AsyncStorage.getItem(CONTEXT_KEY_USER);
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        return true;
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
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const firebaseUser = userCredential.user;
      
      // Get Firebase ID token
      const idToken = await firebaseUser.getIdToken();
      const userData = firebaseUserToUser(firebaseUser);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, idToken);
      await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
      
      setToken(idToken);
      setUser(userData);
    } catch (error: any) {
      console.error('Login error:', error);
      // Map Firebase errors to user-friendly messages
      let errorMessage = 'Error al iniciar sesión';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMessage = 'Credenciales inválidas';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email inválido';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Error de conexión. Verifica tu internet';
      }
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // Sign out from Firebase
      await auth().signOut();
      
      // Clear AsyncStorage
      await AsyncStorage.removeItem(CONTEXT_KEY_TOKEN);
      await AsyncStorage.removeItem(CONTEXT_KEY_USER);
      
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (firebaseUser: FirebaseAuthTypes.User | null) => {
      setIsLoading(true);
      try {
        if (firebaseUser) {
          // User is signed in
          const idToken = await firebaseUser.getIdToken();
          const userData = firebaseUserToUser(firebaseUser);
          
          // Save to AsyncStorage
          await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, idToken);
          await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
          
          setToken(idToken);
          setUser(userData);
        } else {
          // User is signed out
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

    // Initial check
    checkTokenValidity();

    return unsubscribe; // Cleanup subscription on unmount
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
