// Small generated character avatars shared by the agent list and editor.
import Feather from '@expo/vector-icons/Feather';
import { Image, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { radius, useStyles, useTheme, type Palette } from '@/lib/theme';

const SIZES = { sm: 28, md: 40, lg: 64 } as const;
const COLORS: Record<number, string> = {
  0: '#ef4444', 30: '#f97316', 55: '#eab308', 100: '#8ece34', 150: '#22c55e',
  185: '#06b6d4', 215: '#3b82f6', 245: '#5d67ee', 280: '#8b5cf6', 320: '#ec4899',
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

export function Avatar({ agentId, size = 'md', seed, hue, imageSource }: {
  agentId: number | null;
  name?: string | null;
  size?: keyof typeof SIZES;
  seed?: string;
  hue?: number | null;
  imageSource?: { uri: string; headers?: Record<string, string> };
}) {
  const styles = useStyles(createStyles);
  const theme = useTheme();
  const box = SIZES[size];
  const [failedImageUri, setFailedImageUri] = useState<string | null>(null);
  const imageFailed = imageSource?.uri === failedImageUri;
  if (agentId === null) {
    return (
      <View accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.base, { width: box, height: box }, styles.neutral]}>
        <Feather name="message-square" size={size === 'sm' ? 14 : size === 'md' ? 20 : 28} color={theme.muted} />
      </View>
    );
  }
  if (imageSource && !imageFailed) {
    return <Image source={imageSource} resizeMode="cover" onError={() => setFailedImageUri(imageSource?.uri ?? null)}
      accessibilityIgnoresInvertColors accessible={false}
      style={{ width: box, height: box, borderRadius: radius.round }} />;
  }
  const profile = hash(seed || `agent:${agentId}`);
  const color = hue == null ? AUTO[profile % AUTO.length] : (COLORS[hue] ?? AUTO[profile % AUTO.length]);
  const shape = profile % 5;
  const radiusValue = shape === 0 ? box / 2 : shape === 1 ? box * 0.24 : shape === 2 ? box * 0.36 : shape === 3 ? box * 0.43 : box * 0.2;
  const silhouette = shape === 4
    ? { borderTopLeftRadius: box * 0.46, borderTopRightRadius: box * 0.46, borderBottomRightRadius: box * 0.18, borderBottomLeftRadius: box * 0.18 }
    : { borderRadius: radiusValue };
  const eyeVariant = (profile >>> 4) % 3;
  const mouthVariant = (profile >>> 8) % 3;
  const eyeSize = Math.max(2.5, box * (eyeVariant === 2 ? 0.12 : 0.1));
  return (
    <View testID="agent-avatar-generated" accessible={false} importantForAccessibility="no-hide-descendants"
      style={[styles.base, { width: box, height: box, backgroundColor: color }, silhouette]}>
      <View style={[styles.eyes, { gap: box * 0.17, marginTop: box * 0.04 }]}>
        <View style={[styles.eye, { width: eyeSize, height: eyeVariant === 1 ? 2 : eyeSize, marginTop: eyeVariant === 1 ? 3 : 0 }]} />
        <View style={[styles.eye, { width: eyeSize, height: eyeSize }]} />
      </View>
      <View style={[
        styles.mouth,
        mouthVariant === 0
          ? { width: box * 0.27, height: box * 0.11, marginTop: box * 0.08, borderBottomWidth: Math.max(1.3, box * 0.055) }
          : mouthVariant === 1
            ? { width: box * 0.22, height: Math.max(2, box * 0.055), marginTop: box * 0.12, backgroundColor: '#172033' }
            : { width: box * 0.13, height: box * 0.16, marginTop: box * 0.07, borderRadius: radius.round, backgroundColor: '#172033' },
      ]} />
      <View style={[styles.highlight, { backgroundColor: AUTO[(profile >>> 12) % AUTO.length] }]} />
    </View>
  );
}

const createStyles = (p: Palette) => StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  neutral: { borderRadius: radius.round, backgroundColor: p.surface },
  eyes: { flexDirection: 'row', alignItems: 'center' },
  eye: { borderRadius: radius.round, backgroundColor: '#172033' },
  mouth: { borderColor: '#172033', borderBottomLeftRadius: 99, borderBottomRightRadius: 99 },
  highlight: { position: 'absolute', width: 4, height: 4, top: '20%', right: '22%', borderRadius: radius.round, opacity: 0.8 },
});
