import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
  StyleSheet,
  Modal,
} from 'react-native';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CREATE_BOOK_MUTATION,
  UPDATE_BOOK_MUTATION,
  GET_BOOKS,
} from '../../apollo/mutations';
import {
  Book,
  BookContent,
  CreateBookResponse,
  UpdateBookResponse,
  GetBooksResponse,
} from '../../apollo/types';
import { useNavigation } from '@react-navigation/native';
import useStyles from './styles';

const BooksScreen = (): React.JSX.Element => {
  const navigation = useNavigation();
  const styles = useStyles();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [formData, setFormData] = useState<BookContent>({
    title: '',
    author: '',
    published: undefined,
  });

  const { data, loading, error, refetch } =
    useQuery<GetBooksResponse>(GET_BOOKS);
  const [createBook] = useMutation<CreateBookResponse>(CREATE_BOOK_MUTATION);
  const [updateBook] = useMutation<UpdateBookResponse>(UPDATE_BOOK_MUTATION);

  const handleInputChange = (
    field: keyof BookContent,
    value: string | number | undefined,
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      published: undefined,
    });
    setEditingBook(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingBook) {
        // Update existing book
        const result = await updateBook({
          variables: {
            id: editingBook.id,
            book: formData,
          },
        });

        if (result.data?.updateBook?.success) {
          Alert.alert('Éxito', 'Libro actualizado correctamente');
          setIsModalVisible(false);
          resetForm();
          refetch();
        } else {
          Alert.alert(
            'Error',
            result.data?.updateBook?.message || 'Error al actualizar el libro',
          );
        }
      } else {
        // Create new book
        const result = await createBook({
          variables: {
            book: formData,
          },
        });

        if (result.data?.createBook?.success) {
          Alert.alert('Éxito', 'Libro creado correctamente');
          setIsModalVisible(false);
          resetForm();
          refetch();
        } else {
          Alert.alert(
            'Error',
            result.data?.createBook?.message || 'Error al crear el libro',
          );
        }
      }
    } catch (err) {
      Alert.alert('Error', 'Ocurrió un error inesperado');
      console.error('Error:', err);
    }
  };

  const handleEditBook = (book: Book) => {
    setEditingBook(book);
    setFormData({
      title: book.title || '',
      author: book.author || '',
      published: book.published || undefined,
    });
    setIsModalVisible(true);
  };

  const handleCreateBook = () => {
    resetForm();
    setIsModalVisible(true);
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <View style={styles.bookItem}>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title || 'Sin título'}</Text>
        <Text style={styles.bookAuthor}>
          Autor: {item.author || 'Sin autor'}
        </Text>
        <Text style={styles.bookPublished}>
          Año: {item.published || 'Sin año'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => handleEditBook(item)}
      >
        <Text style={styles.editButtonText}>Editar</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Cargando libros...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error al cargar los libros</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.addButtonText}>&lt;&lt;</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Gestión de Libros</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleCreateBook}>
          <Text style={styles.addButtonText}>+ Agregar Libro</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data?.books || []}
        renderItem={renderBookItem}
        keyExtractor={item => item.id}
        style={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingBook ? 'Editar Libro' : 'Nuevo Libro'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Título del libro"
              value={formData.title}
              onChangeText={value => handleInputChange('title', value)}
            />

            <TextInput
              style={styles.input}
              placeholder="Autor"
              value={formData.author}
              onChangeText={value => handleInputChange('author', value)}
            />

            <TextInput
              style={styles.input}
              placeholder="Año de publicación"
              value={formData.published?.toString() || ''}
              onChangeText={value =>
                handleInputChange(
                  'published',
                  value ? parseInt(value) : undefined,
                )
              }
              keyboardType="numeric"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSubmit}
              >
                <Text style={styles.saveButtonText}>
                  {editingBook ? 'Actualizar' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default BooksScreen;
