import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AuthNavigator } from '@/navigation/AuthNavigator';
import { AppNavigator } from '@/navigation/AppNavigator';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useFavoritesStore } from '@/store/favoritesStore';

export function RootNavigator() {
  const { isAuthenticated, isBootstrapping, bootstrap, user } = useAuthStore();
  const { colors, mode, hydrate } = useThemeStore();
  const loadFavorites = useFavoritesStore((s) => s.load);

  useEffect(() => {
    bootstrap();
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) loadFavorites(user.email);
  }, [user, loadFavorites]);

  if (isBootstrapping) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const navTheme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.tabBar,
      text: colors.text,
      border: colors.cardBorder,
      primary: colors.primary,
    },
  };

  return (
    <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1 }}>
      <NavigationContainer theme={navTheme}>
        {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </Animated.View>
  );
}
