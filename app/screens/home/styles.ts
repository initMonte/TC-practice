import { StyleSheet } from 'react-native';

export default () => {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: '#f5f5f5',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 10,
      color: '#333',
    },
    subtitle: {
      fontSize: 18,
      marginBottom: 20,
      color: '#666',
    },
    booksButton: {
      backgroundColor: '#007AFF',
      borderRadius: 8,
      padding: 15,
      alignItems: 'center',
      marginTop: 20,
    },
    booksButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    logoutButton: {
      backgroundColor: '#FF3B30',
      borderRadius: 8,
      padding: 15,
      alignItems: 'center',
      marginTop: 20,
    },
    logoutButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    layout: {
      // borderColor: 'red', borderWidth: 2,
      padding: 10,
    },
  });
};
