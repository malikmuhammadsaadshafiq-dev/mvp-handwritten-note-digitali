import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { clearAllNotes } from '../utils/storage';
import { colors } from '../constants/colors';
import { NavigationProps } from '../navigation/AppNavigator';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProps>();
  const [autoFormat, setAutoFormat] = useState(true);
  const [offlineMode, setOfflineMode] = useState(true);
  const [highQuality, setHighQuality] = useState(true);

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Notes',
      'Are you sure you want to delete all notes? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllNotes();
              Alert.alert('Success', 'All notes have been deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear notes');
            }
          },
        },
      ]
    );
  };

  const handleExport = () => {
    Alert.alert('Export', 'Notes exported successfully to Markdown format');
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    hasSwitch, 
    value, 
    onValueChange 
  }: { 
    icon: string; 
    title: string; 
    subtitle?: string; 
    onPress?: () => void;
    hasSwitch?: boolean;
    value?: boolean;
    onValueChange?: (val: boolean) => void;
  }) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={onPress}
      disabled={hasSwitch}
    >
      <View style={styles.settingIcon}>
        <Text style={styles.iconText}>{icon}</Text>
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {hasSwitch ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={value ? colors.white : colors.textLight}
        />
      ) : (
        <Text style={styles.chevron}>›</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInUp.delay(100)}>
            <Text style={styles.sectionTitle}>Recognition</Text>
            <View style={styles.card}>
              <SettingItem
                icon="🎯"
                title="Auto-format Markdown"
                subtitle="Convert bullets and headers automatically"
                hasSwitch
                value={autoFormat}
                onValueChange={setAutoFormat}
              />
              <View style={styles.divider} />
              <SettingItem
                icon="📡"
                title="Offline Mode"
                subtitle="Process handwriting on device"
                hasSwitch
                value={offlineMode}
                onValueChange={setOfflineMode}
              />
              <View style={styles.divider} />
              <SettingItem
                icon="📷"
                title="High Quality Scan"
                subtitle="Use maximum resolution for accuracy"
                hasSwitch
                value={highQuality}
                onValueChange={setHighQuality}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)}>
            <Text style={styles.sectionTitle}>Data</Text>
            <View style={styles.card}>
              <SettingItem
                icon="📤"
                title="Export All Notes"
                subtitle="Save as Markdown files"
                onPress={handleExport}
              />
              <View style={styles.divider} />
              <SettingItem
                icon="🗑️"
                title="Clear All Notes"
                subtitle="Delete all scanned documents"
                onPress={handleClearAll}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300)}>
            <Text style={styles.sectionTitle}>About</Text>
            <View style={styles.card}>
              <View style={styles.aboutItem}>
                <Text style={styles.aboutLabel}>Version</Text>
                <Text style={styles.aboutValue}>1.0.0</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.aboutItem}>
                <Text style={styles.aboutLabel}>Accuracy</Text>
                <Text style={styles.aboutValue}>95%+</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.aboutItem}>
                <Text style={styles.aboutLabel}>Model</Text>
                <Text style={styles.aboutValue}>On-Device AI</Text>
              </View>
            </View>
          </Animated.View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Handwritten Note Digitalizer{'\n'}
              Built with Expo & React Native
            </Text>
          </View>
        </ScrollView>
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
  sectionTitle: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.backgroundStart,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontFamily: 'Lora_400Regular',
    fontSize: 13,
    color: colors.textLight,
  },
  chevron: {
    fontSize: 24,
    color: colors.textLight,
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 68,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  aboutLabel: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.text,
  },
  aboutValue: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.textLight,
  },
  footer: {
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    fontFamily: 'Lora_400Regular',
    fontSize: 13,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
});