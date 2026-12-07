import { router } from 'expo-router';
import {
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const COMPACT_WIDTH = 520;
const noopSubscribe = () => () => {};

/**
 * The page is rendered on the server without knowing the window size. Labels
 * are only hidden after hydration, so the first client render matches the HTML.
 */
function useCompact() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const { width } = useWindowDimensions();
  return hydrated && width < COMPACT_WIDTH;
}

/** Web: a floating bar at the bottom, with the "new transaction" button in the middle. */
export default function AppTabs() {
  const compact = useCompact();

  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="home" compact={compact}>
              Início
            </TabButton>
          </TabTrigger>
          <TabTrigger name="transactions" href="/transactions" asChild>
            <TabButton icon="transactions" compact={compact}>
              Transações
            </TabButton>
          </TabTrigger>
          <AddButton />
          <TabTrigger name="inventory" href="/inventory" asChild>
            <TabButton icon="inventory" compact={compact}>
              Estoque
            </TabButton>
          </TabTrigger>
          <TabTrigger name="reports" href="/reports" asChild>
            <TabButton icon="reports" compact={compact}>
              Relatórios
            </TabButton>
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabButton icon="settings" compact={compact}>
              Ajustes
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & { icon: IconName; compact: boolean };

export function TabButton({ children, isFocused, icon, compact, ...props }: TabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.text : theme.textSecondary;

  return (
    <Pressable
      {...props}
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && { backgroundColor: theme.backgroundSelected },
        pressed && styles.pressed,
      ]}>
      <Icon name={icon} color={color} size={20} />
      {compact ? null : (
        <ThemedText type="small" numberOfLines={1} style={[styles.tabLabel, { color }]}>
          {children}
        </ThemedText>
      )}
    </Pressable>
  );
}

function AddButton() {
  const theme = useTheme();
  // White circle with a purple "+" on dark themes, purple circle on the light theme.
  const background = theme.dark ? '#FFFFFF' : theme.primary;
  const iconColor = theme.dark ? theme.primary : theme.onPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Nova transação"
      onPress={() => router.push('/transaction/new')}
      style={({ pressed }) => [
        styles.addButton,
        { backgroundColor: background, borderColor: theme.tabBar },
        pressed && styles.pressed,
      ]}>
      <Icon name="add" color={iconColor} size={28} />
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();

  return (
    <View {...props} style={styles.tabListContainer}>
      <View
        style={[styles.innerContainer, { backgroundColor: theme.tabBar, borderColor: theme.cardBorder }]}>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    height: '100%',
  },
  tabListContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 620,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    boxShadow: '0 12px 32px rgba(15, 10, 40, 0.35)',
  },
  tabButton: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
    paddingHorizontal: Spacing.one,
    borderRadius: Radius.pill,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
  addButton: {
    width: 58,
    height: 58,
    marginTop: -26,
    borderRadius: Radius.pill,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(15, 10, 40, 0.35)',
  },
  pressed: {
    opacity: 0.7,
  },
});
