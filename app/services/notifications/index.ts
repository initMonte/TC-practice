import messaging from '@react-native-firebase/messaging';
import { Platform, Alert, PermissionsAndroid } from 'react-native';

/**
 * Servicio de notificaciones push usando React Native Firebase
 */
class NotificationService {
  /**
   * Solicita permisos para notificaciones
   * @returns true si se otorgaron permisos, false en caso contrario
   */
  async requestPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        // En Android 13+ (API 33+), se deben solicitar permisos explícitamente
        if (Platform.Version >= 33) {
          try {
            const granted = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
              {
                title: 'Permisos de Notificaciones',
                message: 'Esta app necesita permisos para enviarte notificaciones',
                buttonNeutral: 'Preguntar después',
                buttonNegative: 'Cancelar',
                buttonPositive: 'OK',
              }
            );
            
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
              console.log('✅ Permisos de notificaciones otorgados en Android');
              return true;
            } else {
              console.warn('❌ Permisos de notificaciones denegados en Android');
              return false;
            }
          } catch (err) {
            console.error('Error solicitando permisos en Android:', err);
            return false;
          }
        } else {
          // En Android < 13, los permisos se otorgan automáticamente
          console.log('✅ Android < 13, permisos automáticos');
          return true;
        }
      }

      // En iOS, se deben solicitar permisos explícitamente
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('✅ Permisos de notificaciones otorgados en iOS:', authStatus);
      } else {
        console.warn('❌ Permisos de notificaciones denegados en iOS:', authStatus);
      }

      return enabled;
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
      return false;
    }
  }

  /**
   * Obtiene el token FCM del dispositivo
   * @returns Token FCM o null si no se puede obtener
   */
  async getToken(): Promise<string | null> {
    try {
      console.log('🔑 Intentando obtener token FCM...');
      const token = await messaging().getToken();
      
      if (token) {
        console.log('✅ FCM Token obtenido exitosamente:');
        console.log('📋 Token:', token);
        console.log('📏 Longitud del token:', token.length);
      } else {
        console.warn('⚠️ Token FCM es null o vacío');
      }
      
      return token;
    } catch (error) {
      console.error('❌ Error getting FCM token:', error);
      console.error('Detalles del error:', JSON.stringify(error, null, 2));
      return null;
    }
  }

  /**
   * Elimina el token FCM del dispositivo
   */
  async deleteToken(): Promise<void> {
    try {
      await messaging().deleteToken();
      console.log('FCM Token deleted');
    } catch (error) {
      console.error('Error deleting FCM token:', error);
    }
  }

  /**
   * Configura los listeners para notificaciones
   */
  setupNotificationListeners() {
    // Listener para cuando la app está en primer plano
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('A new FCM message arrived! (Foreground)', JSON.stringify(remoteMessage));
      
      // Mostrar notificación cuando la app está en primer plano
      if (remoteMessage.notification) {
        const { title, body } = remoteMessage.notification;
        console.log('Notification title:', title);
        console.log('Notification body:', body);
        
        // Mostrar Alert en React Native cuando la app está en primer plano
        Alert.alert(
          title || 'Nueva notificación',
          body || 'Tienes una nueva notificación',
          [{ text: 'OK' }]
        );
      }
    });

    // Listener para cuando el usuario toca una notificación que abrió la app desde background
    const unsubscribeNotificationOpened = messaging().onNotificationOpenedApp(
      remoteMessage => {
        console.log(
          'Notification caused app to open from background state:',
          remoteMessage.notification,
        );
        
        // Aquí puedes navegar a una pantalla específica basada en la notificación
        // Ejemplo: navigation.navigate('DetailScreen', { id: remoteMessage.data?.id });
      },
    );

    // Verificar si la app fue abierta por una notificación cuando estaba cerrada
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
          
          // Aquí puedes navegar a una pantalla específica
          // Ejemplo: navigation.navigate('DetailScreen', { id: remoteMessage.data?.id });
        }
      });

    // Retornar función para limpiar los listeners
    return () => {
      unsubscribeForeground();
      unsubscribeNotificationOpened();
    };
  }

  /**
   * Inicializa el servicio de notificaciones
   */
  async initialize(): Promise<void> {
    try {
      console.log('🚀 Inicializando servicio de notificaciones...');
      console.log('📱 Plataforma:', Platform.OS);
      console.log('🔢 Versión Android:', Platform.OS === 'android' ? Platform.Version : 'N/A');
      
      // Verificar que Firebase esté disponible
      const isFirebaseAvailable = messaging().isDeviceRegisteredForRemoteMessages;
      console.log('🔥 Firebase disponible:', isFirebaseAvailable !== undefined ? 'Sí' : 'Verificando...');
      
      // Solicitar permisos
      console.log('📝 Solicitando permisos...');
      const hasPermission = await this.requestPermission();
      
      if (!hasPermission) {
        console.warn('❌ Permisos de notificaciones no otorgados. Las notificaciones no funcionarán.');
        return;
      }

      // Obtener token
      console.log('🔑 Obteniendo token FCM...');
      const token = await this.getToken();
      
      if (token) {
        // Aquí deberías enviar el token a tu servidor para guardarlo
        // Ejemplo: await sendTokenToServer(token);
        console.log('✅ Token listo para enviar al servidor');
        console.log('💡 Copia este token para probar en Firebase Console:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(token);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      } else {
        console.error('❌ No se pudo obtener el token FCM. Verifica:');
        console.error('   1. Que google-services.json esté en android/app/');
        console.error('   2. Que el emulador tenga Google Play Services');
        console.error('   3. Que la app tenga conexión a internet');
      }

      // Configurar listeners
      console.log('👂 Configurando listeners de notificaciones...');
      this.setupNotificationListeners();
      console.log('✅ Listeners configurados');

      // Listener para cuando el token se actualiza
      messaging().onTokenRefresh(async newToken => {
        console.log('🔄 FCM Token refrescado:', newToken);
        console.log('💡 Nuevo token listo para enviar al servidor');
        // Enviar el nuevo token a tu servidor
        // Ejemplo: await sendTokenToServer(newToken);
      });

      console.log('✅ Servicio de notificaciones inicializado correctamente');
    } catch (error) {
      console.error('❌ Error inicializando servicio de notificaciones:', error);
      console.error('Detalles del error:', JSON.stringify(error, null, 2));
    }
  }
}

export default new NotificationService();

