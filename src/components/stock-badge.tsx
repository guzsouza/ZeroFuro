import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { StockStatus } from '@/utils/inventory';

const LABELS: Record<Exclude<StockStatus, 'ok'>, string> = {
  out: 'Sem estoque',
  low: 'Estoque baixo',
};

/** "Sem estoque" / "Estoque baixo" pill. Renders nothing when the stock is fine. */
export function StockBadge({ status, style }: { status: StockStatus; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  if (status === 'ok') return null;

  const color = status === 'out' ? theme.expense : theme.warning;

  return (
    <View style={[styles.badge, { borderColor: color }, style]}>
      <Icon name="warning" color={color} size={12} />
      <ThemedText type="small" style={[styles.text, { color }]}>
        {LABELS[status]}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 600,
  },
});
