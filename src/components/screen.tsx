import { LinearGradient } from 'expo-linear-gradient';
import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing, WebTabBarSpace } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = PropsWithChildren<{
  /** Adds bottom space for the tab bar. */
  withTabBar?: boolean;
  /** The screen has a navigation header, which already covers the top safe area. */
  withHeader?: boolean;
}>;

/**
 * Base layout for every screen: the theme's gradient background, safe area,
 * scroll, keyboard handling and max width on web.
 */
export function Screen({ children, withTabBar, withHeader }: ScreenProps) {
  const theme = useTheme();
  const bottomSpace = withTabBar ? (Platform.OS === 'web' ? WebTabBarSpace : BottomTabInset) : 0;

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <LinearGradient colors={theme.gradient} style={StyleSheet.absoluteFill} />
      <SafeAreaView
        style={styles.flex}
        edges={withHeader ? ['left', 'right'] : ['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            indicatorStyle={theme.dark ? 'white' : 'black'}
            contentContainerStyle={[styles.content, { paddingBottom: bottomSpace + Spacing.five }]}>
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.four,
  },
});
