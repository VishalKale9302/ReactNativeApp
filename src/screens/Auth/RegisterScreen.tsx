import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { InputField } from '@/components/InputField';
import { RadioGroup } from '@/components/RadioGroup';
import { Dropdown } from '@/components/Dropdown';
import { AnimatedButton } from '@/components/AnimatedButton';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { spacing, typography } from '@/theme/colors';
import { validateRegisterForm, RegisterErrors } from '@/utils/validation';
import { AuthStackParamList } from '@/navigation/types';
import { RegisterFormValues } from '@/types';
import { CITIES } from '@/utils/constants';

const INITIAL_VALUES: RegisterFormValues = {
  fullName: '',
  email: '',
  gender: '',
  mobile: '',
  address: '',
  city: '',
  password: '',
  confirmPassword: '',
};

export function RegisterScreen() {
  const { colors } = useThemeStore();
  const register = useAuthStore((s) => s.register);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setField = <K extends keyof RegisterFormValues>(key: K, value: RegisterFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleRegister = async () => {
    const validation = validateRegisterForm(values);
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    setLoading(true);
    const result = await register(values);
    setLoading(false);
    if (!result.success) setSubmitError(result.error ?? 'Registration failed.');
  };

  return (
    <LinearGradient colors={colors.gradient} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>Join Lumina Gallery in a minute.</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(120).duration(400)} style={styles.form}>
            <InputField
              label="Full Name"
              placeholder="Jane Doe"
              value={values.fullName}
              onChangeText={(v) => setField('fullName', v)}
              error={errors.fullName}
            />
            <InputField
              label="Email Address"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={values.email}
              onChangeText={(v) => setField('email', v)}
              error={errors.email}
            />
            <RadioGroup
              label="Gender"
              options={['Male', 'Female', 'Other']}
              value={values.gender}
              onChange={(v) => setField('gender', v as RegisterFormValues['gender'])}
              error={errors.gender}
            />
            <InputField
              label="Mobile Number"
              placeholder="10-digit number"
              keyboardType="number-pad"
              maxLength={10}
              value={values.mobile}
              onChangeText={(v) => setField('mobile', v.replace(/[^0-9]/g, ''))}
              error={errors.mobile}
            />
            <InputField
              label="Address"
              placeholder="Street, area"
              value={values.address}
              onChangeText={(v) => setField('address', v)}
              error={errors.address}
              multiline
            />
            <Dropdown
              label="City"
              options={CITIES}
              value={values.city}
              onChange={(v) => setField('city', v)}
              error={errors.city}
            />
            <InputField
              label="Password"
              placeholder="At least 6 characters"
              secureTextEntry
              value={values.password}
              onChangeText={(v) => setField('password', v)}
              error={errors.password}
            />
            <InputField
              label="Confirm Password"
              placeholder="Re-enter password"
              secureTextEntry
              value={values.confirmPassword}
              onChangeText={(v) => setField('confirmPassword', v)}
              error={errors.confirmPassword}
            />

            {!!submitError && <Text style={[styles.submitError, { color: colors.danger }]}>{submitError}</Text>}

            <AnimatedButton title="Register" onPress={handleRegister} loading={loading} style={{ marginTop: spacing.sm }} />

            <View style={styles.footer}>
              <Text style={{ color: colors.textMuted }}>Already have an account? </Text>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign in</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.xxl },
  header: { marginBottom: spacing.lg },
  title: { ...typography.h1 },
  subtitle: { ...typography.body, marginTop: spacing.xs },
  form: { width: '100%' },
  submitError: { textAlign: 'center', marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg, marginBottom: spacing.xl },
});
