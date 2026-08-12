import React from 'react';
import { View, TextInput, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/store/themeStore';
import { radius, spacing, typography } from '@/theme/colors';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search by author…' }: SearchBarProps) {
  const { colors } = useThemeStore();
  return (
    <View style={[styles.searchWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.cardBorder }]}>
      <Ionicons name="search" size={18} color={colors.textMuted} />
      <TextInput
        style={[styles.searchInput, { color: colors.text }]}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

export type FilterOption = 'ALL' | 'A_M' | 'N_Z';

const FILTERS: { key: FilterOption; label: string }[] = [
  { key: 'ALL', label: 'All Images' },
  { key: 'A_M', label: 'Author A–M' },
  { key: 'N_Z', label: 'Author N–Z' },
];

interface FilterChipsProps {
  value: FilterOption;
  onChange: (v: FilterOption) => void;
}

export function FilterChips({ value, onChange }: FilterChipsProps) {
  const { colors } = useThemeStore();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
      {FILTERS.map((f) => {
        const active = value === f.key;
        return (
          <Pressable
            key={f.key}
            onPress={() => onChange(f.key)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.inputBackground,
                borderColor: active ? colors.primary : colors.cardBorder,
              },
            ]}
          >
            <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600', fontSize: 13 }}>
              {f.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function applyFilter<T extends { author: string }>(items: T[], filter: FilterOption): T[] {
  if (filter === 'ALL') return items;
  return items.filter((item) => {
    const firstLetter = item.author.trim().charAt(0).toUpperCase();
    if (filter === 'A_M') return firstLetter >= 'A' && firstLetter <= 'M';
    return firstLetter >= 'N' && firstLetter <= 'Z';
  });
}

const styles = StyleSheet.create({
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  searchInput: { flex: 1, paddingVertical: 10, ...typography.body },
  chipRow: { gap: spacing.sm, paddingBottom: spacing.sm },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
});
