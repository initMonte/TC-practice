import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../providers/auth';
import {
  NativeStackNavigator,
  NativeStackScreen,
} from '@/navigation/core/CommonNavigator';
import { HomeScreen, LoginScreen, BooksScreen } from '@/screens';

import type { JSX } from 'react';

const AuthNavigator = (): JSX.Element => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NativeStackNavigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <NativeStackScreen
            name="HomeScreen"
            component={HomeScreen}
            options={{ title: 'Home' }}
          />
          <NativeStackScreen
            name="BooksScreen"
            component={BooksScreen}
            options={{ title: 'Gestión de Libros' }}
          />
        </>
      ) : (
        <NativeStackScreen
          name="LoginScreen"
          component={LoginScreen}
          options={{ title: 'Iniciar Sesión' }}
        />
      )}
    </NativeStackNavigator>
  );
};

export default AuthNavigator;
