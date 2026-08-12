// Premium "Midnight Gold" palette — deep navy/charcoal base with a warm gold accent.
// Designed to feel editorial and high-end rather than generic Material defaults.

export const palette = {
  gold: '#D4AF6A',
  goldSoft: '#E8CFA0',
  goldDeep: '#B8863E',
  ink: '#0B0F19',
  inkSoft: '#141B2D',
  inkCard: '#1B2438',
  slate: '#8A93A6',
  slateLight: '#C4CAD6',
  cream: '#FAF7F2',
  creamCard: '#FFFFFF',
  creamMuted: '#F1ECE3',
  espresso: '#3A3229',
  danger: '#E5637B',
  success: '#5FBF9F',
  overlay: 'rgba(11, 15, 25, 0.72)',
};

export interface ThemeColors {
  mode: 'light' | 'dark';
  background: string;
  backgroundAlt: string;
  card: string;
  cardBorder: string;
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  text: string;
  textMuted: string;
  textInverse: string;
  danger: string;
  success: string;
  overlay: string;
  shadow: string;
  gradient: [string, string];
  tabBar: string;
  inputBackground: string;
  placeholder: string;
}

export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: palette.ink,
  backgroundAlt: palette.inkSoft,
  card: palette.inkCard,
  cardBorder: 'rgba(212, 175, 106, 0.18)',
  primary: palette.gold,
  primaryMuted: palette.goldDeep,
  onPrimary: palette.ink,
  text: '#F5F1E8',
  textMuted: palette.slate,
  textInverse: palette.ink,
  danger: palette.danger,
  success: palette.success,
  overlay: palette.overlay,
  shadow: 'rgba(0,0,0,0.45)',
  gradient: [palette.inkSoft, palette.ink],
  tabBar: palette.inkSoft,
  inputBackground: 'rgba(255,255,255,0.05)',
  placeholder: '#5D6472',
};

export const lightTheme: ThemeColors = {
  mode: 'light',
  background: palette.cream,
  backgroundAlt: palette.creamMuted,
  card: palette.creamCard,
  cardBorder: 'rgba(184, 134, 62, 0.18)',
  primary: palette.goldDeep,
  primaryMuted: palette.gold,
  onPrimary: '#FFFFFF',
  text: palette.espresso,
  textMuted: '#8C8272',
  textInverse: palette.cream,
  danger: '#C7405A',
  success: '#2F9E7A',
  overlay: 'rgba(58, 50, 41, 0.55)',
  shadow: 'rgba(58, 50, 41, 0.15)',
  gradient: [palette.creamMuted, palette.cream],
  tabBar: palette.creamCard,
  inputBackground: 'rgba(58, 50, 41, 0.04)',
  placeholder: '#B3A896',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 };
export const typography = {
  h1: { fontSize: 30, fontWeight: '700' as const, letterSpacing: 0.2 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: 0.2 },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const, letterSpacing: 0.4 },
  button: { fontSize: 16, fontWeight: '600' as const, letterSpacing: 0.3 },
};
