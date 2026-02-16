import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Note } from '../types';
import { colors } from '../constants/colors';

const { width } = Dimensions.get('window');

interface NoteCardProps {
  note: Note;
  index: number;
  onPress: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const NoteCard: React.FC<NoteCardProps> = ({ note, index, onPress }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <AnimatedTouchable
      entering={FadeInUp.delay(index * 100).springify()}
      style={[styles.container, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {note.title}
        </Text>
        <Text style={styles.preview} numberOfLines={3}>
          {note.content}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.date}>{formatDate(note.createdAt)}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>95% match</Text>
          </View>
        </View>
      </View>
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    padding: 16,
  },
  title: {
    fontFamily: 'Lora_700Bold',
    fontSize: 18,
    color: colors.text,
    marginBottom: 8,
  },
  preview: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
  },
  badge: {
    backgroundColor: colors.backgroundStart,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 11,
    color: colors.accentDark,
  },
});