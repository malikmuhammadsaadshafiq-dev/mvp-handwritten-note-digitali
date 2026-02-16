import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';
import { processHandwriting } from '../api/ai';
import { saveNote } from '../utils/storage';
import { ProcessedImage } from '../types';
import { colors } from '../constants/colors';
import { NavigationProps } from '../navigation/AppNavigator';

export const ScanScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  const [image, setImage] = useState<ProcessedImage | null>(null);
  const [processing, setProcessing] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [title, setTitle] = useState('');

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to scan notes');
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImage({
          uri: asset.uri,
          base64: asset.base64 || '',
          width: asset.width,
          height: asset.height,
        });
        setRecognizedText('');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture image');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImage({
          uri: asset.uri,
          base64: asset.base64 || '',
          width: asset.width,
          height: asset.height,
        });
        setRecognizedText('');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image');
    }
  };

  const processImage = async () => {
    if (!image) return;

    setProcessing(true);
    try {
      const result = await processHandwriting(image);
      setRecognizedText(result.text);
      setTitle('Scanned Note ' + new Date().toLocaleDateString());
      
      Alert.alert(
        'Success', 
        `Text recognized with ${Math.round(result.confidence * 100)}% confidence`,
        [
          {
            text: 'Save Note',
            onPress: () => saveScannedNote(result.text, result.markdown),
          },
          {
            text: 'Edit First',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to process handwriting');
    } finally {
      setProcessing(false);
    }
  };

  const saveScannedNote = async (text: string, markdown: string) => {
    try {
      const note = {
        id: Date.now().toString(),
        title: title || 'Scanned Note',
        content: text,
        markdownContent: markdown,
        imageUri: image?.uri || '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      
      await saveNote(note);
      Alert.alert('Success', 'Note saved successfully');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    }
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
            <Text style={styles.headerTitle}>Scan Document</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {!image ? (
              <Animated.View 
                entering={FadeIn}
                style={styles.uploadContainer}
              >
                <View style={styles.uploadBox}>
                  <Text style={styles.uploadIcon}>📷</Text>
                  <Text style={styles.uploadTitle}>Capture or Upload</Text>
                  <Text style={styles.uploadSubtitle}>
                    Take a photo of your handwritten notes or select from gallery
                  </Text>
                  
                  <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
                      <LinearGradient
                        colors={[colors.accent, colors.rose]}
                        style={styles.buttonGradient}
                      >
                        <Text style={styles.buttonText}>📷 Camera</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                      <LinearGradient
                        colors={[colors.accent, colors.rose]}
                        style={styles.buttonGradient}
                      >
                        <Text style={styles.buttonText}>🖼️ Gallery</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </Animated.View>
            ) : (
              <Animated.View entering={SlideInUp}>
                <View style={styles.imageContainer}>
                  <Image source={{ uri: image.uri }} style={styles.image} />
                  <TouchableOpacity 
                    style={styles.retakeButton}
                    onPress={() => setImage(null)}
                  >
                    <Text style={styles.retakeText}>Retake</Text>
                  </TouchableOpacity>
                </View>

                {processing ? (
                  <View style={styles.processingContainer}>
                    <ActivityIndicator size="large" color={colors.accent} />
                    <Text style={styles.processingText}>
                      Analyzing handwriting...
                    </Text>
                    <Text style={styles.processingSubtext}>
                      Detecting paragraphs & formatting
                    </Text>
                  </View>
                ) : (
                  <View style={styles.actionsContainer}>
                    {!recognizedText ? (
                      <TouchableOpacity 
                        style={styles.processButton}
                        onPress={processImage}
                      >
                        <LinearGradient
                          colors={[colors.accent, colors.rose]}
                          style={styles.processGradient}
                        >
                          <Text style={styles.processButtonText}>
                            ✨ Digitize Text
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.resultContainer}>
                        <Text style={styles.resultLabel}>Recognized Text:</Text>
                        <View style={styles.resultBox}>
                          <Text style={styles.resultText}>{recognizedText}</Text>
                        </View>
                        <TouchableOpacity 
                          style={styles.saveButton}
                          onPress={() => saveScannedNote(recognizedText, recognizedText)}
                        >
                          <LinearGradient
                            colors={[colors.accent, colors.rose]}
                            style={styles.processGradient}
                          >
                            <Text style={styles.processButtonText}>
                              💾 Save Note
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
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
  headerTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
  },
  placeholder: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  uploadContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  uploadBox: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    width: '100%',
  },
  uploadIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  uploadTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 24,
    color: colors.text,
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  imageContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    height: 400,
    resizeMode: 'cover',
  },
  retakeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retakeText: {
    fontFamily: 'Lora_600SemiBold',
    color: colors.white,
    fontSize: 14,
  },
  processingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  processingText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 18,
    color: colors.text,
    marginTop: 16,
  },
  processingSubtext: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
    marginTop: 8,
  },
  actionsContainer: {
    marginTop: 8,
  },
  processButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  processGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  processButtonText: {
    fontFamily: 'Lora_700Bold',
    fontSize: 18,
    color: colors.white,
  },
  resultContainer: {
    gap: 16,
  },
  resultLabel: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.text,
  },
  resultBox: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: 200,
  },
  resultText: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});