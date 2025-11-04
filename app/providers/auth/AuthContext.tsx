import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation } from '@apollo/client/react';
import { LOGIN_MUTATION } from '../../apollo/mutations';
import { LoginResponse, LoginVariables } from '../../apollo/types';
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
  const [loginMutation] = useMutation<LoginResponse, LoginVariables>(LOGIN_MUTATION);

  const isAuthenticated = !!token && !!user;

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

      // Aquí puedes agregar lógica para verificar si el token está vencido
      // Por ejemplo, decodificar el JWT y verificar la fecha de expiración
      // Por ahora, simplemente verificamos que exista
      
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      return true;
    } catch (error) {
      console.error('Error checking token validity:', error);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    
    try {
      const { data } = await loginMutation({
        variables: { email, password }
      });

      if (data?.login) {
        const { token: authToken, user: userData } = data.login;
        
        // Guardar en AsyncStorage
        await AsyncStorage.setItem(CONTEXT_KEY_TOKEN, authToken);
        await AsyncStorage.setItem(CONTEXT_KEY_USER, JSON.stringify(userData));
        
        setToken(authToken);
        setUser(userData);
      } else {
        throw new Error('No se recibieron datos de autenticación');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(CONTEXT_KEY_TOKEN);
      await AsyncStorage.removeItem(CONTEXT_KEY_USER);
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Verificar autenticación al cargar la app
  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);
      try {
        await checkTokenValidity();
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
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
