import { LoginScreen } from '@/screens';

import type { ScreenProps } from '@/types';

export default {
  initialRouteName: 'LoginScreen',
  screenOptions: ({ navigation }: ScreenProps) => ({
    headerShown: false, // Ocultar header en login
    gestureEnabled: false, // Deshabilitar gestos de navegación
  }),
  screens: [
    {
      component: LoginScreen,
      name: 'LoginScreen',
      options: { title: 'Iniciar Sesión' },
    },
  ],
};
