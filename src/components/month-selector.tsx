import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMonth, shiftMonth, type MonthRef } from '@/utils/format';

type MonthSelectorProps = {
  value: MonthRef;
  onChange: (month: MonthRef) => void;
};

export function MonthSelector({ value, onChange }: MonthSelectorProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mês anterior"
        hitSlop={12}
        onPress={() => onChange(shiftMonth(value, -1))}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
        <Icon name="chevronLeft" color={theme.text} size={18} />
      </Pressable>
      <ThemedText type="smallBold" accessibilityRole="header">
        {formatMonth(value)}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Próximo mês"
        hitSlop={12}
        onPress={() => onChange(shiftMonth(value, 1))}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
        <Icon name="chevronRight" color={theme.text} size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.one,
    minHeight: 46,
  },
  arrow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
  },
});
