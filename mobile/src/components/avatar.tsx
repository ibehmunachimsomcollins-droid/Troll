// Small generated character avatars shared by the agent list and editor.
import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';

import { radius, useStyles, useTheme, type Palette } from '@/lib/theme';

const SIZES = { sm: 28, md: 40, lg: 64 } as const;
const COLORS: Record<number, string> = {
  0: '#ef4444', 30: '#f97316', 55: '#eab308', 150: '#22c55e',
  185: '#06b6d4', 215: '#3b82f6', 245: '#8b5cf6', 320: '#ec4899',
};
const AUTO = Object.values(COLORS);

function hash(value: string): number {
  let result = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 0x01000193);
  }
  return result >>> 0;
}

export function Avatar({ agentId, size = 'md', seed, hue }: {
  agentId: number | null;
  name?: string | null;
  size?: keyof typeof SIZES;
  seed?: string;
  hue?: number | null;
}) {
  const styles = useStyles(createStyles);
  const theme = useTheme();
  const box = SIZES[size];
  if (agentId === null) {
    return (
      <View accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.base, { width: box, height: box }, styles.neutral]}>
        <Feather name="message-square" size={size === 'sm' ? 14 : size === 'md' ? 20 : 28} color={theme.muted} />
      </View>
    );
  }
  const profile = hash(seed || `agent:${agentId}`);
  const color = hue == null ? AUTO[profile % AUTO.length] : (COLORS[hue] ?? AUTO[profile % AUTO.length]);
  const radiusValue = profile % 3 === 0 ? box / 2 : box * 0.32;
  const eyeSize = Math.max(2.5, box * 0.1);
  return (
    <View testID="agent-avatar-generated" accessible={false} importantForAccessibility="no-hide-descendants"
      style={[styles.base, { width: box, height: box, backgroundColor: color, borderRadius: radiusValue }]}>
      <View style={[styles.eyes, { gap: box * 0.17, marginTop: box * 0.04 }]}>
        <View style={[styles.eye, { width: eyeSize, height: eyeSize }]} />
        <View style={[styles.eye, { width: eyeSize, height: eyeSize }]} />
      </View>
      <View style={[styles.mouth, { width: box * 0.27, height: box * 0.11, marginTop: box * 0.08, borderBottomWidth: Math.max(1.3, box * 0.055) }]} />
    </View>
  );
}

const createStyles = (p: Palette) => StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  neutral: { borderRadius: radius.round, backgroundColor: p.surface },
  eyes: { flexDirection: 'row', alignItems: 'center' },
  eye: { borderRadius: radius.round, backgroundColor: '#172033' },
  mouth: { borderColor: '#172033', borderBottomLeftRadius: 99, borderBottomRightRadius: 99 },
});
