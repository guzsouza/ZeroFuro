/**
 * The app's three themes. Every screen reads colors through `useTheme()`, so
 * changing the theme in Settings repaints the whole app.
 *
 * - default: ZeroFuro's identity. Purple gradient background, translucent
 *   ("glass") cards with soft borders and pill-shaped controls.
 * - light / dark: neutral backgrounds with the same purple accent.
 */

import '@/global.css';

import { Platform } from 'react-native';

export type ThemeName = 'default' | 'light' | 'dark';

/** At least two colors, from top to bottom. */
type Gradient = readonly [string, string, ...string[]];

type Palette = {
  text: string;
  textSecondary: string;
  /** Solid color behind the gradient, also used by headers and the navigator. */
  background: string;
  /** Inputs, chips and other small surfaces. */
  backgroundElement: string;
  backgroundSelected: string;
  border: string;
  /** Cards. Translucent in the default theme. */
  card: string;
  cardBorder: string;
  tabBar: string;
  primary: string;
  onPrimary: string;
  /** Links and highlighted text. Readable on the background (primary may not be). */
  link: string;
  income: string;
  expense: string;
  warning: string;
};

export type Theme = Palette & {
  name: ThemeName;
  /** Light text on a dark background (status bar, keyboard, navigator). */
  dark: boolean;
  /** Screen background, top to bottom. */
  gradient: Gradient;
  /** Accent used in bars and charts, left to right. */
  accentGradient: Gradient;
};

export type ThemeColor = keyof Palette;

export const Themes: Record<ThemeName, Theme> = {
  default: {
    name: 'default',
    dark: true,
    gradient: ['#4C3BA0', '#33267A', '#1D1650'],
    accentGradient: ['#4FC3F7', '#8B7CF6', '#F472B6'],
    text: '#FFFFFF',
    textSecondary: 'rgba(235, 230, 255, 0.72)',
    background: '#4C3BA0',
    backgroundElement: 'rgba(255, 255, 255, 0.10)',
    backgroundSelected: 'rgba(255, 255, 255, 0.22)',
    border: 'rgba(255, 255, 255, 0.18)',
    card: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    tabBar: '#241B5E',
    primary: '#6C5CE7',
    onPrimary: '#FFFFFF',
    link: '#CFC6FF',
    income: '#5EEAD4',
    expense: '#FF8FB1',
    warning: '#FFD166',
  },
  light: {
    name: 'light',
    dark: false,
    gradient: ['#F7F6FD', '#EEECF8'],
    accentGradient: ['#38BDF8', '#7C6CF2', '#EC4899'],
    text: '#17142E',
    textSecondary: '#5F5B78',
    background: '#F7F6FD',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E8E5FA',
    border: '#DDD9EE',
    card: '#FFFFFF',
    cardBorder: '#E6E3F3',
    tabBar: '#FFFFFF',
    primary: '#5B4BD5',
    onPrimary: '#FFFFFF',
    link: '#5B4BD5',
    income: '#13804A',
    expense: '#C8344F',
    warning: '#A15C00',
  },
  dark: {
    name: 'dark',
    dark: true,
    gradient: ['#15141D', '#0B0A10'],
    accentGradient: ['#38BDF8', '#8B7CF6', '#F472B6'],
    text: '#F3F2F8',
    textSecondary: '#A8A5B8',
    background: '#15141D',
    backgroundElement: '#1F1E2A',
    backgroundSelected: '#2C2A3B',
    border: '#33314A',
    card: '#191822',
    cardBorder: '#29273A',
    tabBar: '#121119',
    primary: '#6C5CE7',
    onPrimary: '#FFFFFF',
    link: '#AFA3FF',
    income: '#3DD68C',
    expense: '#FF6B81',
    warning: '#FBBF24',
  },
};

export const ThemeOptions: { name: ThemeName; label: string; description: string }[] = [
  { name: 'default', label: 'Padrão', description: 'Roxo com cartões translúcidos' },
  { name: 'light', label: 'Claro', description: 'Fundo claro' },
  { name: 'dark', label: 'Escuro', description: 'Fundo escuro' },
];

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'default' || value === 'light' || value === 'dark';
}

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Corner radius. Large and pill-shaped, like the prototype. */
export const Radius = {
  small: 12,
  medium: 18,
  large: 26,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
/** Space at the bottom of web pages for the floating tab bar. */
export const WebTabBarSpace = 112;
export const MaxContentWidth = 800;
