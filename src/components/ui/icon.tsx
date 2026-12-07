import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

type SymbolName = Exclude<SymbolViewProps['name'], string>;

/** SF Symbol on iOS, Material Symbol on Android and web. */
function symbol(ios: SymbolName['ios'], material: SymbolName['android']): SymbolName {
  return { ios, android: material, web: material };
}

const ICONS = {
  home: symbol('house.fill', 'home'),
  transactions: symbol('list.bullet.rectangle.fill', 'receipt_long'),
  inventory: symbol('shippingbox.fill', 'inventory_2'),
  reports: symbol('chart.bar.fill', 'bar_chart'),
  settings: symbol('gearshape.fill', 'settings'),
  add: symbol('plus', 'add'),
  remove: symbol('minus', 'remove'),
  close: symbol('xmark.circle.fill', 'close'),
  edit: symbol('pencil', 'edit'),
  delete: symbol('trash', 'delete'),
  search: symbol('magnifyingglass', 'search'),
  warning: symbol('exclamationmark.triangle.fill', 'warning'),
  entry: symbol('arrow.down.circle.fill', 'arrow_downward'),
  exit: symbol('arrow.up.circle.fill', 'arrow_upward'),
  income: symbol('arrow.up.right', 'trending_up'),
  expense: symbol('arrow.down.right', 'trending_down'),
  wallet: symbol('wallet.bifold.fill', 'account_balance_wallet'),
  category: symbol('tag.fill', 'sell'),
  chart: symbol('chart.pie.fill', 'pie_chart'),
  history: symbol('clock.arrow.circlepath', 'history'),
  lock: symbol('lock.fill', 'lock'),
  palette: symbol('paintpalette.fill', 'palette'),
  person: symbol('person.crop.circle.fill', 'person'),
  logout: symbol('rectangle.portrait.and.arrow.right', 'logout'),
  check: symbol('checkmark.circle.fill', 'check_circle'),
  chevronLeft: symbol('chevron.left', 'chevron_left'),
  chevronRight: symbol('chevron.right', 'chevron_right'),
  savings: symbol('banknote.fill', 'savings'),
  insights: symbol('sparkles', 'insights'),
  info: symbol('info.circle.fill', 'info'),
  plans: symbol('crown.fill', 'workspace_premium'),
  ai: symbol('sparkles', 'auto_awesome'),
  camera: symbol('camera.fill', 'photo_camera'),
  chat: symbol('bubble.left.and.bubble.right.fill', 'chat'),
  calendar: symbol('calendar', 'calendar_month'),
  download: symbol('arrow.down.doc.fill', 'download'),
} satisfies Record<string, SymbolName>;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  color: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, color, size = 20, style }: IconProps) {
  return (
    <SymbolView
      name={ICONS[name]}
      tintColor={color}
      size={size}
      style={style}
      // Decorative: the text next to the icon already says what it is.
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
