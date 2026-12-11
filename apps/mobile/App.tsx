import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useAppStore } from './store/useAppStore';
import { AppLogo } from './components/AppLogo';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { ShortsFeedScreen } from './screens/ShortsFeedScreen';
import { SearchFinderScreen } from './screens/SearchFinderScreen';
import { ConversionExplorerScreen } from './screens/ConversionExplorerScreen';
import { QuizScreen } from './screens/QuizScreen';
import { RevisionCentreScreen } from './screens/RevisionCentreScreen';
import { BookmarksAndProgressScreen } from './screens/BookmarksAndProgressScreen';
import { ListBrowseScreen } from './screens/ListBrowseScreen';
import { SettingsAndAuthScreen } from './screens/SettingsAndAuthScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const { isHydrated, hydrateApp, hasSeenOnboarding, themeMode } = useAppStore();
  const mainOpacity = useRef(new Animated.Value(1)).current;
  const prevOnboarded = useRef(hasSeenOnboarding);

  useEffect(() => {
    void hydrateApp();
  }, [hydrateApp]);

  useEffect(() => {
    if (!prevOnboarded.current && hasSeenOnboarding) {
      mainOpacity.setValue(0);
      Animated.timing(mainOpacity, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
    prevOnboarded.current = hasSeenOnboarding;
  }, [hasSeenOnboarding, mainOpacity]);

  if (!isHydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: '#071B3D', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <AppLogo size={72} />
        <ActivityIndicator size="large" color="#00D9FF" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0F2557' }}>
      <SafeAreaProvider>
        <StatusBar style={themeMode === 'dark' ? 'light' : 'auto'} />
        {!hasSeenOnboarding ? (
          <OnboardingScreen />
        ) : (
          <Animated.View style={{ flex: 1, opacity: mainOpacity }}>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Home" component={HomeDashboardScreen} />
                <Stack.Screen name="ShortsFeed" component={ShortsFeedScreen} />
                <Stack.Screen name="Search" component={SearchFinderScreen} />
                <Stack.Screen name="Conversions" component={ConversionExplorerScreen} />
                <Stack.Screen name="Quiz" component={QuizScreen} />
                <Stack.Screen name="Revision" component={RevisionCentreScreen} />
                <Stack.Screen name="BookmarksProgress" component={BookmarksAndProgressScreen} />
                <Stack.Screen name="ListBrowse" component={ListBrowseScreen} />
                <Stack.Screen name="Settings" component={SettingsAndAuthScreen} />
              </Stack.Navigator>
            </NavigationContainer>
          </Animated.View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
