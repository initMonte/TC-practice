import { Text, View, TouchableOpacity, Alert } from 'react-native';

import useStyles from './styles';
import { useAuth } from '../../providers/auth';

import type { JSX } from 'react';
import { useQuery } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { APOLLO_SERVER_URL } from '@env';
import { useNavigation } from '@react-navigation/native';

const GET_BOOKS = gql`
  query GetBooks {
    books {
      title
    }
  }
`;

const HomeScreen = (): JSX.Element => {
  const { error, data } = useQuery(GET_BOOKS);
  const { user, logout } = useAuth();
  const styles = useStyles();
  const navigation = useNavigation();

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout,
        },
      ],
    );
  };

  const handleNavigateToBooks = () => {
    navigation.navigate('BooksScreen' as never);
  };

  console.log('data', data);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Bienvenido, {user?.fullName || user?.email}
      </Text>
      <Text style={styles.subtitle}>Home</Text>

      <Text style={{ color: 'green' }}>{JSON.stringify(data)}</Text>
      <Text style={{ color: 'red' }}>{JSON.stringify(error)}</Text>
      <Text style={{ color: 'black' }}>TEST ENV: {APOLLO_SERVER_URL}</Text>

      <TouchableOpacity
        style={styles.booksButton}
        onPress={handleNavigateToBooks}
      >
        <Text style={styles.booksButtonText}>Gestionar Libros</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;
