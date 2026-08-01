import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'door'
  | 'users'
  | 'coins'
  | 'receipt'
  | 'wrench'
  | 'megaphone'
  | 'clipboard'
  | 'box'
  | 'shield'
  | 'clock'
  | 'grid'
  | 'chevronleft'
  | 'chevronright'
  | 'search'
  | 'plus';

type Props = { name: IconName; size?: number; color?: string };

export function Icon({ name, size = 16, color = 'currentColor' }: Props) {
  const stroke = color;
  const sw = 2;

  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M3 11.5 12 4l9 7.5" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'door':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="3" width="16" height="18" rx="2" stroke={stroke} strokeWidth={sw} />
          <Path d="M4 8h16" stroke={stroke} strokeWidth={sw} />
          <Circle cx="15" cy="13" r="1" fill={stroke} />
        </Svg>
      );
    case 'users':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="9" cy="8" r="3.2" stroke={stroke} strokeWidth={sw} />
          <Path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx="17.5" cy="9" r="2.3" stroke={stroke} strokeWidth={sw} />
          <Path d="M15.2 14.3c2.3.4 4.2 2.3 4.2 5.7" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
    case 'coins':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Ellipse cx="12" cy="6" rx="7" ry="3" stroke={stroke} strokeWidth={sw} />
          <Path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" stroke={stroke} strokeWidth={sw} />
          <Path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" stroke={stroke} strokeWidth={sw} />
        </Svg>
      );
    case 'receipt':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <Path d="M9 8h6M9 12h6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
    case 'wrench':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M14.7 6.3a3 3 0 1 0-4.2 4.2L3 18v3h3l7.5-7.5a3 3 0 0 0 4.2-4.2Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );
    case 'megaphone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M3 11v2a2 2 0 0 0 2 2h1l2 5h2l-1-5h2l8 4V6l-8 4H6a2 2 0 0 0-2 2Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );
    case 'clipboard':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="5" y="4" width="14" height="17" rx="2" stroke={stroke} strokeWidth={sw} />
          <Path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" stroke={stroke} strokeWidth={sw} />
          <Path d="M9 11h6M9 15h6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
    case 'box':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M21 8 12 3 3 8v8l9 5 9-5Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <Path d="M3 8l9 5 9-5M12 13v8" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );
    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );
    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={stroke} strokeWidth={sw} />
          <Path d="M12 7v5l3.5 2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
    case 'grid':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="4" width="7" height="7" rx="1.5" stroke={stroke} strokeWidth={sw} />
          <Rect x="13" y="4" width="7" height="7" rx="1.5" stroke={stroke} strokeWidth={sw} />
          <Rect x="4" y="13" width="7" height="7" rx="1.5" stroke={stroke} strokeWidth={sw} />
          <Rect x="13" y="13" width="7" height="7" rx="1.5" stroke={stroke} strokeWidth={sw} />
        </Svg>
      );
    case 'chevronleft':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M15 5l-7 7 7 7" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'chevronright':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M9 5l7 7-7 7" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="11" cy="11" r="7" stroke={stroke} strokeWidth={sw} />
          <Path d="m21 21-4.3-4.3" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
    case 'plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 5v14M5 12h14" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      );
    default:
      return null;
  }
}
