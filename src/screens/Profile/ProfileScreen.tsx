import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Image } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { InputField } from '@/components/InputField';
import { RadioGroup } from '@/components/RadioGroup';
import { Dropdown } from '@/components/Dropdown';
import { AnimatedButton } from '@/components/AnimatedButton';
import { spacing, typography, radius } from '@/theme/colors';
import { CITIES } from '@/utils/constants';
import { isValidMobile } from '@/utils/validation';

const AVATARS = [
  'https://api.dicebear.com/7.x/thumbs/png?seed=Aurora&backgroundColor=D4AF6A',
  'https://api.dicebear.com/7.x/thumbs/png?seed=Nova&backgroundColor=8A93A6',
  'https://api.dicebear.com/7.x/thumbs/png?seed=Orion&backgroundColor=5FBF9F',
  'https://api.dicebear.com/7.x/thumbs/png?seed=Iris&backgroundColor=E5637B',
  'https://api.dicebear.com/7.x/thumbs/png?seed=Sable&backgroundColor=B8863E',
  'https://api.dicebear.com/7.x/thumbs/png?seed=Wren&backgroundColor=141B2D',
];

export function ProfileScreen() {
  const { colors, mode, toggleTheme } = useThemeStore();
  const { user, updateProfile, logout } = useAuthStore();
  const clearFavorites = useFavoritesStore((s) => s.clear);

  const [editing, setEditing] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    mobile: user?.mobile ?? '',
    address: user?.address ?? '',
    city: user?.city ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.address.trim() || !form.city) {
      setError('All fields are required.');
      return;
    }
    if (!isValidMobile(form.mobile)) {
      setError('Mobile number must be exactly 10 digits.');
      return;
    }
    setError(null);
    setSaving(true);
    await updateProfile(form);
    setSaving(false);
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          clearFavorites();
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.scroll}>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
        <Pressable onPress={toggleTheme} style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Ionicons name={mode === 'dark' ? 'sunny' : 'moon'} size={18} color={colors.primary} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(100)} style={styles.avatarSection}>
        <Pressable onPress={() => setShowAvatarPicker((v) => !v)}>
          <Image
            source={{ uri: user.avatar ?? AVATARS[0] }}
            style={[styles.avatar, { borderColor: colors.primary }]}
          />
          <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="pencil" size={12} color={colors.onPrimary} />
          </View>
        </Pressable>
        <Text style={[styles.name, { color: colors.text }]}>{user.fullName}</Text>
        <Text style={[styles.email, { color: colors.textMuted }]}>{user.email}</Text>
      </Animated.View>

      {showAvatarPicker && (
        <Animated.View entering={FadeIn} style={styles.avatarGrid}>
          {AVATARS.map((uri) => (
            <Pressable
              key={uri}
              onPress={() => {
                updateProfile({ avatar: uri });
                setShowAvatarPicker(false);
              }}
            >
              <Image source={{ uri }} style={styles.avatarOption} />
            </Pressable>
          ))}
        </Animated.View>
      )}

      <Animated.View entering={FadeIn.delay(150)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        {editing ? (
          <>
            <InputField label="Full Name" value={form.fullName} onChangeText={(v) => setForm((f) => ({ ...f, fullName: v }))} />
            <InputField
              label="Mobile Number"
              keyboardType="number-pad"
              maxLength={10}
              value={form.mobile}
              onChangeText={(v) => setForm((f) => ({ ...f, mobile: v.replace(/[^0-9]/g, '') }))}
            />
            <InputField label="Address" value={form.address} onChangeText={(v) => setForm((f) => ({ ...f, address: v }))} multiline />
            <Dropdown label="City" options={CITIES} value={form.city} onChange={(v) => setForm((f) => ({ ...f, city: v }))} />
            {!!error && <Text style={{ color: colors.danger, marginBottom: spacing.sm }}>{error}</Text>}
            <View style={styles.editActions}>
              <AnimatedButton title="Cancel" variant="outline" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              <AnimatedButton title="Save" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <>
            <ProfileRow icon="call-outline" label="Mobile" value={user.mobile} />
            <ProfileRow icon="male-female-outline" label="Gender" value={user.gender} />
            <ProfileRow icon="home-outline" label="Address" value={user.address} />
            <ProfileRow icon="location-outline" label="City" value={user.city} />
            <AnimatedButton title="Edit Profile" variant="outline" onPress={() => setEditing(true)} style={{ marginTop: spacing.sm }} />
          </>
        )}
      </Animated.View>

      <Animated.View entering={FadeIn.delay(200)} style={{ marginTop: spacing.lg }}>
        <AnimatedButton title="Log Out" variant="ghost" onPress={handleLogout} />
      </Animated.View>
    </ScrollView>
  );
}

function ProfileRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  const { colors } = useThemeStore();
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.primary} style={{ width: 26 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  title: { ...typography.h1 },
  iconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatarSection: { alignItems: 'center', marginBottom: spacing.md },
  avatar: { width: 92, height: 92, borderRadius: 46, borderWidth: 2 },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { ...typography.h2, marginTop: spacing.sm },
  email: { ...typography.body, marginTop: 2 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginBottom: spacing.md },
  avatarOption: { width: 56, height: 56, borderRadius: 28 },
  card: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg, marginTop: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  rowLabel: { ...typography.caption, textTransform: 'uppercase' },
  rowValue: { ...typography.body, marginTop: 2 },
  editActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
