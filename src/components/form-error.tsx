import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

/** Error message shown below a form. Renders nothing when there is no error. */
export function FormError({ message }: { message: string | null }) {
  const theme = useTheme();
  if (!message) return null;

  return (
    <ThemedText accessibilityRole="alert" style={{ color: theme.expense }}>
      {message}
    </ThemedText>
  );
}
