import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Markdown from 'react-native-markdown-display';
import Animated, { FadeIn } from 'react-native-reanimated';
import { saveNote, deleteNote } from '../utils/storage';
import { Note } from '../types';
import { colors } from '../constants/colors';
import { NavigationProps, DetailScreenRouteProp } from '../navigation/AppNavigator';

export const DetailScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  const route = useRoute<DetailScreenRouteProp>();
  const { note: initialNote } = route.params;
  
  const [note, setNote] = useState<Note>(initialNote);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(initialNote.content);
  const [editedTitle, setEditedTitle] = useState(initialNote.title);
  const [showPreview, setShowPreview] = useState(true);

  const handleSave = async () => {
    try {
      const updatedNote = {
        ...note,
        title: editedTitle,
        content: editedContent,
        markdownContent: editedContent,
        updatedAt: Date.now(),
      };
      await saveNote(updatedNote);
      setNote(updatedNote);
      setIsEditing(false);
      Alert.alert('Success', 'Note updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save changes');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNote(note.id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete note');
            }
          },
        },
      ]
    );
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            
            <View style={styles.headerActions}>
              {!isEditing ? (
                <>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => setIsEditing(true)}
                  >
                    <Text style={styles.actionIcon}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={handleDelete}
                  >
                    <Text style={styles.actionIcon}>🗑️</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={handleSave}
                >
                  <Text style={styles.actionIcon}>💾</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={FadeIn}>
              {isEditing ? (
                <View style={styles.editContainer}>
                  <Text style={styles.label}>Title</Text>
                  <TextInput
                    style={styles.titleInput}
                    value={editedTitle}
                    onChangeText={setEditedTitle}
                    placeholder="Note title..."
                    placeholderTextColor={colors.textLight}
                  />
                  
                  <Text style={styles.label}>Content</Text>
                  <TextInput
                    style={styles.contentInput}
                    value={editedContent}
                    onChangeText={setEditedContent}
                    multiline
                    placeholder="Note content..."
                    placeholderTextColor={colors.textLight}
                    textAlignVertical="top"
                  />
                </View>
              ) : (
                <View style={styles.viewContainer}>
                  <Text style={styles.title}>{note.title}</Text>
                  <Text style={styles.date}>{formatDate(note.createdAt)}</Text>
                  
                  {note.imageUri && note.imageUri.startsWith('data:') && (
                    <Image source={{ uri: note.imageUri }} style={styles.image} />
                  )}
                  
                  <View style={styles.toggleContainer}>
                    <TouchableOpacity 
                      style={[styles.toggleButton, showPreview && styles.toggleActive]}
                      onPress={() => setShowPreview(true)}
                    >
                      <Text style={[styles.toggleText, showPreview && styles.toggleTextActive]}>
                        Preview
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.toggleButton, !showPreview && styles.toggleActive]}
                      onPress={() => setShowPreview(false)}
                    >
                      <Text style={[styles.toggleText, !showPreview && styles.toggleTextActive]}>
                        Raw Text
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.contentCard}>
                    {showPreview ? (
                      <Markdown style={markdownStyles}>
                        {note.markdownContent || note.content}
                      </Markdown>
                    ) : (
                      <Text style={styles.rawText}>{note.content}</Text>
                    )}
                  </View>
                </View>
              )}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const markdownStyles = {
  body: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  heading1: {
    fontFamily: 'Lora_700Bold',
    fontSize: 24,
    color: colors.text,
    marginVertical: 16,
  },
  heading2: {
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
    marginVertical: 12,
  },
  strong: {
    fontFamily: 'Lora_700Bold',
  },
  em: {
    fontFamily: 'Lora_400Regular',
    fontStyle: 'italic',
  },
  bullet_list: {
    marginVertical: 8,
  },
  ordered_list: {
    marginVertical: 8,
  },
  list_item: {
    marginVertical: 4,
  },
  blockquote: {
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
    paddingLeft: 16,
    marginVertical: 12,
    fontStyle: 'italic',
  },
  code_inline: {
    backgroundColor: colors.backgroundStart,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  backIcon: {
    fontSize: 24,
    color: colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  deleteButton: {
    borderColor: colors.rose,
  },
  actionIcon: {
    fontSize: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  viewContainer: {
    gap: 16,
  },
  title: {
    fontFamily: 'Lora_700Bold',
    fontSize: 28,
    color: colors.text,
    lineHeight: 36,
  },
  date: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    backgroundColor: colors.border,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleActive: {
    backgroundColor: colors.white,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
  },
  toggleTextActive: {
    color: colors.accentDark,
  },
  contentCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rawText: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  editContainer: {
    gap: 16,
  },
  label: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: -8,
  },
  titleInput: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contentInput: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 300,
    lineHeight: 24,
  },
});