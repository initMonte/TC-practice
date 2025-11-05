import { useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import RootNavigator from '@/navigation';
import { AuthNavigator } from '@/stacks';

import 'react-native-gesture-handler';
import { AppaApolloProvider } from './app/apollo/provider';
import { AuthProvider } from './app/providers/auth';
import notificationService from './app/services/notifications';

export default function App() {
  useEffect(() => {
    notificationService.initialize();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['right', 'bottom', 'left']} />
      <AppaApolloProvider>
        <AuthProvider>
          <RootNavigator>
            <AuthNavigator />
          </RootNavigator>
        </AuthProvider>
      </AppaApolloProvider>
    </SafeAreaProvider>
  );
}
