import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/store/themeStore';
import { spacing, typography } from '@/theme/colors';
import { AnimatedButton } from './AnimatedButton';

export function LoadingView({ label = 'Loading images…' }: { label?: string }) {
  const { colors } = useThemeStore();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useThemeStore();
  return (
    <Animated.View entering={FadeIn} style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={40} color={colors.danger} />
      <Text style={[styles.text, { color: colors.text, textAlign: 'center' }]}>{message}</Text>
      <View style={{ marginTop: spacing.md, width: 160 }}>
        <AnimatedButton title="Retry" onPress={onRetry} />
      </View>
    </Animated.View>
  );
}

export function EmptyView({ icon = 'images-outline', title, subtitle }: { icon?: any; title: string; subtitle?: string }) {
  const { colors } = useThemeStore();
  return (
    <Animated.View entering={FadeIn} style={styles.center}>
      <Ionicons name={icon} size={44} color={colors.textMuted} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {!!subtitle && <Text style={[styles.text, { color: colors.textMuted, textAlign: 'center' }]}>{subtitle}</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  text: { ...typography.body, marginTop: spacing.xs },
  title: { ...typography.h3, marginTop: spacing.sm },
});
