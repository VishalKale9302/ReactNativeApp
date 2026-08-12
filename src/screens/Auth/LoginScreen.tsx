import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { InputField } from '@/components/InputField';
import { AnimatedButton } from '@/components/AnimatedButton';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { spacing, typography } from '@/theme/colors';
import { validateLoginForm } from '@/utils/validation';
import { AuthStackParamList } from '@/navigation/types';

export function LoginScreen() {
  const { colors } = useThemeStore();
  const login = useAuthStore((s) => s.login);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const validation = validateLoginForm(email, password);
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.success) setSubmitError(result.error ?? 'Login failed.');
  };

  return (
    <LinearGradient colors={colors.gradient} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <Text style={{ fontSize: 28 }}>✦</Text>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Lumina Gallery</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>Welcome back. Sign in to continue.</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(150).duration(400)} style={styles.form}>
            <InputField
              label="Email Address"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
            />
            <InputField
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />

            {!!submitError && <Text style={[styles.submitError, { color: colors.danger }]}>{submitError}</Text>}

            <AnimatedButton title="Sign In" onPress={handleLogin} loading={loading} style={{ marginTop: spacing.sm }} />

            <View style={styles.footer}>
              <Text style={{ color: colors.textMuted }}>New here? </Text>
              <Pressable onPress={() => navigation.navigate('Register')}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Create an account</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.h1 },
  subtitle: { ...typography.body, marginTop: spacing.xs },
  form: { width: '100%' },
  submitError: { textAlign: 'center', marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
});
