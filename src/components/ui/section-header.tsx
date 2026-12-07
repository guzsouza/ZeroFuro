import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SectionHeaderProps = {
  title: string;
  icon?: IconName;
  /** Optional link on the right, e.g. "Ver todas". */
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, icon, actionLabel, onAction }: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {icon ? <Icon name={icon} color={theme.textSecondary} size={14} /> : null}
      <ThemedText type="label" accessibilityRole="header" style={styles.title}>
        {title}
      </ThemedText>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="link" hitSlop={8} onPress={onAction} style={styles.action}>
          <ThemedText type="small" style={{ color: theme.link }}>
            {actionLabel}
          </ThemedText>
          <Icon name="chevronRight" color={theme.link} size={14} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    flex: 1,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half,
  },
});
