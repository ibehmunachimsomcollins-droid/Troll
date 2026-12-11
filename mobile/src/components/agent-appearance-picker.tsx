import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Text } from '@/components/text';
import { useStyles, type Palette } from '@/lib/theme';

const HUES = [
  { value: null, label: 'Auto', color: null },
  { value: 0, label: 'Red', color: '#ef4444' },
  { value: 30, label: 'Orange', color: '#f97316' },
  { value: 55, label: 'Yellow', color: '#eab308' },
  { value: 100, label: 'Lime', color: '#84cc16' },
  { value: 150, label: 'Green', color: '#22c55e' },
  { value: 185, label: 'Teal', color: '#14b8a6' },
  { value: 215, label: 'Blue', color: '#3b82f6' },
  { value: 245, label: 'Indigo', color: '#6366f1' },
  { value: 280, label: 'Violet', color: '#8b5cf6' },
  { value: 320, label: 'Magenta', color: '#ec4899' },
] as const;

export function AgentAppearancePicker({
  seed,
  hue,
  disabled,
  onSeedChange,
  onHueChange,
}: {
  seed: string;
  hue: number | null;
  disabled: boolean;
  onSeedChange: (seed: string) => void;
  onHueChange: (hue: number | null) => void;
}) {
  const styles = useStyles(createStyles);
  const [batch, setBatch] = useState(0);

  // Fixed set of solid shape seeds so the grid looks consistent (like the Grok picker)
  const choices = useMemo(() => {
    const fixed = [
      seed,
      `agent:shape:0:${batch}`,
      `agent:shape:1:${batch}`,
      `agent:shape:2:${batch}`,
      `agent:shape:3:${batch}`,
      `agent:shape:4:${batch}`,
      `agent:shape:5:${batch}`,
      `agent:shape:6:${batch}`,
      `agent:shape:7:${batch}`,
      `agent:blob:0:${batch}`,
      `agent:blob:1:${batch}`,
      `agent:pill:0:${batch}`,
    ];
    // Deduplicate while keeping order
    return fixed.filter((value, index, arr) => arr.indexOf(value) === index);
  }, [seed, batch]);

  return (
    <View style={styles.wrap}>
      <View style={styles.heading}>
        <Text style={styles.title}>Shape</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Shuffle shapes"
          disabled={disabled}
          onPress={() => setBatch((value) => value + 1)}
        >
          <Text style={styles.shuffle}>Shuffle</Text>
        </Pressable>
      </View>

      <View style={styles.faces}>
        {choices.map((candidate, index) => (
          <Pressable
            key={candidate}
            accessibilityRole="radio"
            accessibilityLabel={`Shape ${index + 1}`}
            accessibilityState={{ checked: candidate === seed, disabled }}
            disabled={disabled}
            onPress={() => onSeedChange(candidate)}
            style={[styles.face, candidate === seed && styles.selected]}
          >
            <Avatar agentId={0} seed={candidate} hue={hue} size="md" />
          </Pressable>
        ))}
      </View>

      <Text style={styles.title}>Color</Text>
      <View style={styles.colors}>
        {HUES.map((option) => (
          <Pressable
            key={option.label}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: option.value === hue, disabled }}
            disabled={disabled}
            onPress={() => onHueChange(option.value)}
            style={[styles.colorChoice, option.value === hue && styles.colorSelected]}
          >
            <View
              style={[
                styles.swatch,
                option.value === null ? styles.autoSwatch : { backgroundColor: option.color! },
              ]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const createStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { width: '100%', gap: 14 },
    heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: {
      color: p.text,
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 0.2,
    },
    shuffle: { color: p.accentText, fontSize: 15, fontWeight: '600' },
    faces: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 10,
    },
    face: {
      width: 58,
      height: 58,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: p.border,
      backgroundColor: p.surface,
    },
    selected: {
      borderColor: p.accent,
      borderWidth: 2.5,
      backgroundColor: p.surfaceStrong,
    },
    colors: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 12,
    },
    colorChoice: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2.5,
      borderColor: 'transparent',
    },
    colorSelected: { borderColor: p.text },
    swatch: { width: 28, height: 28, borderRadius: 14 },
    autoSwatch: {
      backgroundColor: '#64748b',
      borderWidth: 1,
      borderColor: p.border,
    },
  });
