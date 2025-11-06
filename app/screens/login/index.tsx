// import React, { useState } from 'react';
// import type { JSX } from 'react';
// import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
// import useStyles from './styles'
// import { useAuth } from '../../providers/auth';

// const LoginScreen = (): JSX.Element => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const { login, isLoading } = useAuth();
//   const styles = useStyles();

//   const handleLogin = async () => {
//     if (!email || !password) {
//       Alert.alert('Error', 'Por favor completa todos los campos');
//       return;
//     }

//     try {
//       await login(email, password);
//     } catch (error) {
//       Alert.alert('Error', 'Credenciales inválidas');
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Iniciar Sesión</Text>
      
//       <View style={styles.form}>
//         <TextInput
//           style={styles.input}
//           placeholder="Email"
//           value={email}
//           onChangeText={setEmail}
//           keyboardType="email-address"
//           autoCapitalize="none"
//           autoCorrect={false}
//         />
        
//         <TextInput
//           style={styles.input}
//           placeholder="Contraseña"
//           value={password}
//           onChangeText={setPassword}
//           secureTextEntry
//           autoCapitalize="none"
//           autoCorrect={false}
//         />
        
//         <TouchableOpacity
//           style={[styles.button, isLoading && styles.buttonDisabled]}
//           onPress={handleLogin}
//           disabled={isLoading}
//         >
//           <Text style={styles.buttonText}>
//             {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// export default LoginScreen;

import React, { useState } from 'react';
import type { JSX } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../providers/auth';
import useStyles from './styles';
import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
} from '@react-native-google-signin/google-signin';

const LoginScreen = (): JSX.Element => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loginWithGoogle, isLoading } = useAuth();
  const styles = useStyles();


  const handleGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      
      // According to docs: response.type can be 'success', 'cancelled', or 'noSavedCredentialFound'
      // Check response type directly (as shown in documentation)
      const responseType = (response as any).type;
      
      if (responseType === 'success') {
        // Get the idToken from the response data
        const idToken = (response as any).data?.idToken;
        if (idToken) {
          // Import Firebase auth functions to sign in with credential
          const { signInWithCredential, GoogleAuthProvider } = await import('firebase/auth');
          const { auth } = await import('../../config/firebase');
          
          // Create a Google credential with the token
          const googleCredential = GoogleAuthProvider.credential(idToken);
          
          // Sign in with Firebase
          const userCredential = await signInWithCredential(auth, googleCredential);
          // The auth context will handle the state update via onAuthStateChanged
        } else {
          Alert.alert('Error', 'No se pudo obtener el token de Google');
        }
      } else if (responseType === 'cancelled') {
        // User cancelled the sign-in - don't show alert, it's expected
        return;
      } else {
        // Other response types (noSavedCredentialFound shouldn't happen with signIn())
        Alert.alert('Error', 'No se pudo completar el inicio de sesión');
      }
    } catch (error: any) {
      console.error('Google Sign-In error:', error);
      let errorMessage = 'Error al iniciar sesión con Google';
      
      // Check if error has a code property (using statusCodes from docs)
      if (error.code) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            errorMessage = 'Ya hay un inicio de sesión en progreso';
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            errorMessage = 'Google Play Services no disponible';
            break;
          case statusCodes.SIGN_IN_CANCELLED:
            // User cancelled - don't show error
            return;
          default:
            errorMessage = error.message || 'Error desconocido';
        }
      } else {
        errorMessage = error.message || 'Error al iniciar sesión con Google';
      }
      
      Alert.alert('Error', errorMessage);
    }
  };
  
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      // Use the auth context to handle the login (which uses Firebase internally)
      await login(email, password);
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = 'Credenciales inválidas';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Usuario no encontrado';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Contraseña incorrecta';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email inválido';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Error de conexión. Verifica tu internet';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Credenciales inválidas';
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error: any) {
      console.error('Google login error:', error);
      let errorMessage = 'Error al iniciar sesión con Google';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.code === 'sign_in_cancelled') {
        errorMessage = 'Inicio de sesión cancelado';
      } else if (error.code === 'play_services_not_available') {
        errorMessage = 'Google Play Services no disponible';
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar Sesión</Text>
      
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>o</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Use the built-in GoogleSigninButton component from the library */}
        <GoogleSigninButton
          style={{ width: '100%', height: 48, marginTop: 10 }}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Dark}
          onPress={handleGoogleSignIn}
          disabled={isLoading}
        />
      </View>
    </View>
  );
};

export default LoginScreen;