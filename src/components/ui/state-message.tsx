import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StateMessageProps = {
  icon: IconName;
  title: string;
  message?: string;
};

/** Centered icon and text for empty lists and errors. */
export function StateMessage({ icon, title, message }: StateMessageProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Icon name={icon} color={theme.textSecondary} size={32} />
      <ThemedText type="smallBold" style={styles.center}>
        {title}
      </ThemedText>
      {message ? (
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          {message}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  center: {
    textAlign: 'center',
  },
});
