import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Spacing } from '@/constants/theme';
import { formatCurrency } from '@/utils/format';
import type { CategoryShare } from '@/utils/reports';

type CategoryBarsProps = {
  items: CategoryShare[];
  /** Bar color. Without it, the theme's accent gradient is used. */
  color?: string;
  emptyMessage: string;
};

/** Horizontal bars with each category's share of the total. */
export function CategoryBars({ items, color, emptyMessage }: CategoryBarsProps) {
  if (items.length === 0) {
    return (
      <ThemedText type="small" themeColor="textSecondary">
        {emptyMessage}
      </ThemedText>
    );
  }

  return (
    <View style={styles.list}>
      {items.map((item) => {
        const percent = Math.round(item.share * 100);
        return (
          <View
            key={item.name}
            accessible
            accessibilityLabel={`${item.name}: ${formatCurrency(item.total)}, ${percent}%`}
            style={styles.item}>
            <View style={styles.labels}>
              <ThemedText type="small" numberOfLines={1} style={styles.name}>
                {item.name}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {percent}%
              </ThemedText>
              <ThemedText type="smallBold">{formatCurrency(item.total)}</ThemedText>
            </View>
            <ProgressBar value={item.share} color={color} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.one,
  },
  labels: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  name: {
    flex: 1,
  },
});
