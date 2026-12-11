// Solid generated character avatars (plush-style shapes + eyes) shared by the agent list and editor.
import Feather from '@expo/vector-icons/Feather';
import { Image, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { radius, useStyles, useTheme, type Palette } from '@/lib/theme';

const SIZES = { sm: 28, md: 44, lg: 72 } as const;

const COLORS: Record<number, string> = {
  0: '#ef4444',
  30: '#f97316',
  55: '#eab308',
  100: '#84cc16',
  150: '#22c55e',
  185: '#14b8a6',
  215: '#3b82f6',
  245: '#6366f1',
  280: '#8b5cf6',
  320: '#ec4899',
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

/** Solid shape silhouettes inspired by the plush agent picker (round, soft-square, pill, triangle, diamond, blob…). */
function silhouetteFor(shape: number, box: number) {
  switch (shape % 8) {
    case 0: // full circle (classic plush)
      return { borderRadius: box / 2 };
    case 1: // soft square
      return { borderRadius: box * 0.28 };
    case 2: // horizontal pill
      return { borderRadius: box * 0.42, transform: [{ scaleX: 1.08 }] as const };
    case 3: // upright soft triangle-ish (pointy top)
      return {
        borderTopLeftRadius: box * 0.48,
        borderTopRightRadius: box * 0.48,
        borderBottomLeftRadius: box * 0.18,
        borderBottomRightRadius: box * 0.18,
      };
    case 4: // diamond / kite
      return {
        borderRadius: box * 0.22,
        transform: [{ rotate: '45deg' }] as const,
      };
    case 5: // soft blob (asymmetric)
      return {
        borderTopLeftRadius: box * 0.45,
        borderTopRightRadius: box * 0.32,
        borderBottomRightRadius: box * 0.48,
        borderBottomLeftRadius: box * 0.28,
      };
    case 6: // rounded hex-ish
      return { borderRadius: box * 0.2 };
    default: // soft vertical capsule
      return {
        borderTopLeftRadius: box * 0.42,
        borderTopRightRadius: box * 0.42,
        borderBottomLeftRadius: box * 0.42,
        borderBottomRightRadius: box * 0.42,
        transform: [{ scaleY: 1.06 }] as const,
      };
  }
}

export function Avatar({
  agentId,
  size = 'md',
  seed,
  hue,
  imageSource,
}: {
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
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[styles.base, { width: box, height: box }, styles.neutral]}
      >
        <Feather name="message-square" size={size === 'sm' ? 14 : size === 'md' ? 20 : 28} color={theme.muted} />
      </View>
    );
  }

  if (imageSource && !imageFailed) {
    return (
      <Image
        source={imageSource}
        resizeMode="cover"
        onError={() => setFailedImageUri(imageSource?.uri ?? null)}
        accessibilityIgnoresInvertColors
        accessible={false}
        style={{ width: box, height: box, borderRadius: radius.round }}
      />
    );
  }

  const profile = hash(seed || `agent:${agentId}`);
  const color = hue == null ? AUTO[profile % AUTO.length] : (COLORS[hue] ?? AUTO[profile % AUTO.length]);
  const shape = profile % 8;
  const eyeVariant = (profile >>> 4) % 5;
  const silhouette = silhouetteFor(shape, box);

  // Eye geometry – solid oval / round pairs matching the Grok-style picker
  const eyeW = Math.max(3.5, box * (eyeVariant === 1 || eyeVariant === 3 ? 0.13 : 0.11));
  const eyeH =
    eyeVariant === 1
      ? Math.max(2, box * 0.06) // flat horizontal
      : eyeVariant === 2
        ? Math.max(4, box * 0.14) // tall vertical
        : eyeVariant === 3
          ? Math.max(3, box * 0.09) // soft oval
          : Math.max(3.5, box * 0.11); // round
  const eyeGap = box * (eyeVariant === 4 ? 0.22 : 0.16);
  const eyeTop = box * (eyeVariant === 2 ? 0.22 : 0.28);
  const eyeColor = '#f5f0e8'; // warm cream like the screenshots

  return (
    <View
      testID="agent-avatar-generated"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.base, { width: box, height: box, backgroundColor: color }, silhouette]}
    >
      <View style={[styles.eyes, { gap: eyeGap, marginTop: eyeTop }]}>
        <View style={[styles.eye, { width: eyeW, height: eyeH, backgroundColor: eyeColor }]} />
        <View style={[styles.eye, { width: eyeW, height: eyeH, backgroundColor: eyeColor }]} />
      </View>
      {/* subtle highlight for a soft “plush” feel */}
      <View
        style={[
          styles.highlight,
          {
            width: box * 0.18,
            height: box * 0.12,
            top: box * 0.14,
            right: box * 0.16,
            backgroundColor: 'rgba(255,255,255,0.35)',
          },
        ]}
      />
    </View>
  );
}

const createStyles = (p: Palette) =>
  StyleSheet.create({
    base: { alignItems: 'center', justifyContent: 'flex-start', overflow: 'hidden' },
    neutral: { borderRadius: radius.round, backgroundColor: p.surface },
    eyes: { flexDirection: 'row', alignItems: 'center' },
    eye: { borderRadius: radius.round },
    highlight: { position: 'absolute', borderRadius: radius.round, opacity: 0.9 },
  });
