import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CardProps = PropsWithChildren<{
  /** Small uppercase caption at the top ("DESPESAS POR CATEGORIA"). */
  label?: string;
  icon?: IconName;
  /** Element on the right side of the label row, e.g. a "Ver todos" link. */
  action?: ReactNode;
  /** Makes the whole card pressable. */
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}>;

/** Translucent ("glass") card used to group content on every screen. */
export function Card({ label, icon, action, onPress, accessibilityLabel, style, children }: CardProps) {
  const theme = useTheme();
  const cardStyle = [
    styles.card,
    { backgroundColor: theme.card, borderColor: theme.cardBorder },
    style,
  ];

  const content = (
    <>
      {label ? (
        <View style={styles.labelRow}>
          {icon ? <Icon name={icon} color={theme.textSecondary} size={14} /> : null}
          <ThemedText type="label" style={styles.labelText}>
            {label}
          </ThemedText>
          {action}
        </View>
      ) : null}
      {children}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}>
        {content}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.large,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  labelText: {
    flex: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
