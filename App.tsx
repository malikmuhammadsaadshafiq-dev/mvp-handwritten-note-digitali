import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts, Lora_400Regular, Lora_600SemiBold, Lora_700Bold } from '@expo-google-fonts/lora';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { seedData } from './src/utils/storage';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './src/constants/colors';

export default function App() {
  const [fontsLoaded] = useFonts({
    Lora_400Regular,
    Lora_600SemiBold,
    Lora_700Bold,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await seedData();
      setReady(true);
    };
    init();
  }, []);

  if (!fontsLoaded || !ready) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
          style={styles.gradient}
        >
          <ActivityIndicator size="large" color={colors.accent} />
        </LinearGradient>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});