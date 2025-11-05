import { HomeScreen, BooksScreen } from '@/screens';

import type { ScreenProps } from '@/types';

// Este archivo ya no es necesario ya que las pantallas están configuradas directamente en AuthNavigator
// Se mantiene para compatibilidad futura si se necesita un stack separado para home

export default {
  initialRouteName: 'HomeScreen',
  screenOptions: ({ navigation }: ScreenProps) => ({
    // headerTitleStyle: { color: text },
    // headerStyle: { backgroundColor: primary },
    headerShown: true,
    headerTitleAlign: 'center',
    drawerAllowFontScaling: true,
    // headerShown: false,
    // drawerStatusBarAnimation: 'slide',
    // drawerType: isLargeScreen ? 'permanent' : 'back',
    // drawerLabelStyle: { fontSize: 16, ...theme.fonts.medium },
    // drawerLabel: ({ focused }: { focused: boolean; }) => <Icon name={focused ? 'home-outline' : 'home'} />,
    // FIXME: Should by used DrawerNavigationOptions but it throws an error
    // drawerActiveTintColor: 'red',
    // drawerInactiveTintColor: 'blue',
    // drawerInactiveBackgroundColor: 'green',
    // drawerActiveBackgroundColor: 'violet',
    // drawerStyle: { width: isLargeScreen ? 'auto' : '100%' },
    // drawerContentStyle: { backgroundColor: 'red' },
    // drawerContentContainerStyle: { backgroundColor: 'red' },
  }),
  screens: [
    {
      component: HomeScreen,
      name: 'HomeScreen',
      options: { title: 'screens.home.title' },
    },
    {
      component: BooksScreen,
      name: 'BooksScreen',
      options: { title: 'Gestión de Libros' },
    },
  ],
};
