import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMonth, shiftMonth, type MonthRef } from '@/utils/format';

type MonthSelectorProps = {
  value: MonthRef;
  onChange: (month: MonthRef) => void;
};

export function MonthSelector({ value, onChange }: MonthSelectorProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundElement }]}>
      <Pressable
        accessibilityLabel="Mês anterior"
        hitSlop={12}
        onPress={() => onChange(shiftMonth(value, -1))}
        style={styles.arrow}>
        <ThemedText type="smallBold">‹</ThemedText>
      </Pressable>
      <ThemedText type="smallBold">{formatMonth(value)}</ThemedText>
      <Pressable
        accessibilityLabel="Próximo mês"
        hitSlop={12}
        onPress={() => onChange(shiftMonth(value, 1))}
        style={styles.arrow}>
        <ThemedText type="smallBold">›</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.two,
    minHeight: 44,
  },
  arrow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
});
