import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import RootNavigator from '@/navigation';
import { AuthNavigator } from '@/stacks';

import 'react-native-gesture-handler';
import { AppaApolloProvider } from './app/apollo/provider';
import { AuthProvider } from './app/providers/auth';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: '866990639633-dv31gvk7u4k3ds6jtk0878ds7cfk671m.apps.googleusercontent.com', // From google-services.json
  offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
  forceCodeForRefreshToken: true, // [Android] related to `serverAuthCode`, read the docs link below *.
});

export default function App() {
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
