import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useThemeStore } from '@/store/themeStore';
import { radius, spacing, typography } from '@/theme/colors';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export function InputField({ label, error, rightElement, style, ...rest }: Props) {
  const { colors } = useThemeStore();
  const [focused, setFocused] = useState(false);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(error ? colors.danger : focused ? colors.primary : colors.cardBorder, {
      duration: 180,
    }),
  }));

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Animated.View
        style={[
          styles.inputWrapper,
          borderStyle,
          { backgroundColor: colors.inputBackground },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }, style]}
          placeholderTextColor={colors.placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
        {rightElement}
      </Animated.View>
      {!!error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { ...typography.caption, marginBottom: spacing.xs, textTransform: 'uppercase' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    ...typography.body,
  },
  error: { marginTop: spacing.xs, fontSize: 12 },
});
