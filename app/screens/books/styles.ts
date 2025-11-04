import { StyleSheet } from 'react-native';

const useStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f5f5f5',
      padding: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#333',
    },
    backButton: {
      backgroundColor: '#FF3B30',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
    addButton: {
      backgroundColor: '#007AFF',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
    addButtonText: {
      color: 'white',
      fontWeight: '600',
    },
    list: {
      flex: 1,
    },
    bookItem: {
      backgroundColor: 'white',
      padding: 16,
      marginBottom: 12,
      borderRadius: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    bookInfo: {
      flex: 1,
    },
    bookTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 4,
    },
    bookAuthor: {
      fontSize: 14,
      color: '#666',
      marginBottom: 2,
    },
    bookPublished: {
      fontSize: 14,
      color: '#666',
    },
    editButton: {
      backgroundColor: '#FF9500',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
    },
    editButtonText: {
      color: 'white',
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: 'white',
      padding: 24,
      borderRadius: 12,
      width: '90%',
      maxWidth: 400,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 20,
      textAlign: 'center',
    },
    input: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      fontSize: 16,
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    modalButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      marginHorizontal: 4,
    },
    cancelButton: {
      backgroundColor: '#f0f0f0',
    },
    saveButton: {
      backgroundColor: '#007AFF',
    },
    cancelButtonText: {
      color: '#333',
      textAlign: 'center',
      fontWeight: '600',
    },
    saveButtonText: {
      color: 'white',
      textAlign: 'center',
      fontWeight: '600',
    },
    loadingText: {
      fontSize: 16,
      color: '#666',
      textAlign: 'center',
      marginTop: 50,
    },
    errorText: {
      fontSize: 16,
      color: '#FF3B30',
      textAlign: 'center',
      marginTop: 50,
    },
    retryButton: {
      backgroundColor: '#007AFF',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 8,
      marginTop: 20,
      alignSelf: 'center',
    },
    retryButtonText: {
      color: 'white',
      fontWeight: '600',
    },
  });
};

export default useStyles;
