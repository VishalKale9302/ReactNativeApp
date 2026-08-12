import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useThemeStore } from '@/store/themeStore';
import { radius, spacing, typography } from '@/theme/colors';

interface Props {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function RadioGroup({ label, options, value, onChange, error }: Props) {
  const { colors } = useThemeStore();
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <View style={styles.row}>
        {options.map((option) => {
          const selected = value === option;
          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.cardBorder,
                  backgroundColor: selected ? colors.primary + '22' : colors.inputBackground,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    borderColor: selected ? colors.primary : colors.textMuted,
                    backgroundColor: selected ? colors.primary : 'transparent',
                  },
                ]}
              />
              <Text style={{ color: colors.text }}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
      {!!error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { ...typography.caption, marginBottom: spacing.xs, textTransform: 'uppercase' },
  row: { flexDirection: 'row', gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5 },
  error: { marginTop: spacing.xs, fontSize: 12 },
});
