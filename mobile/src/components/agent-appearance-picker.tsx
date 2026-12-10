import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Text } from '@/components/text';
import { useStyles, type Palette } from '@/lib/theme';

const HUES = [
  { value: null, label: 'Auto', color: 'conic-gradient' },
  { value: 0, label: 'Red', color: '#ef4444' },
  { value: 30, label: 'Orange', color: '#f97316' },
  { value: 55, label: 'Yellow', color: '#eab308' },
  { value: 100, label: 'Lime', color: '#8ece34' },
  { value: 150, label: 'Green', color: '#22c55e' },
  { value: 185, label: 'Cyan', color: '#06b6d4' },
  { value: 215, label: 'Blue', color: '#3b82f6' },
  { value: 245, label: 'Indigo', color: '#5d67ee' },
  { value: 280, label: 'Violet', color: '#8b5cf6' },
  { value: 320, label: 'Magenta', color: '#ec4899' },
] as const;

export function AgentAppearancePicker({ seed, hue, disabled, onSeedChange, onHueChange }: {
  seed: string; hue: number | null; disabled: boolean;
  onSeedChange: (seed: string) => void; onHueChange: (hue: number | null) => void;
}) {
  const styles = useStyles(createStyles);
  const [batch, setBatch] = useState(0);
  const choices = useMemo(() => [seed, ...Array.from({ length: 7 }, (_, index) => `agent:face:${batch}:${index + 1}`).filter((value) => value !== seed)], [seed, batch]);
  return (
    <View style={styles.wrap}>
      <View style={styles.heading}>
        <Text style={styles.title}>Character</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Shuffle avatar choices" disabled={disabled} onPress={() => setBatch((value) => value + 1)}>
          <Text style={styles.shuffle}>Shuffle</Text>
        </Pressable>
      </View>
      <View style={styles.faces}>
        {choices.map((candidate, index) => (
          <Pressable key={candidate} accessibilityRole="radio" accessibilityLabel={`Face ${index + 1}`}
            accessibilityState={{ checked: candidate === seed, disabled }} disabled={disabled}
            onPress={() => onSeedChange(candidate)}
            style={[styles.face, candidate === seed && styles.selected]}>
            <Avatar agentId={0} seed={candidate} hue={hue} size="md" />
          </Pressable>
        ))}
      </View>
      <Text style={styles.title}>Colour</Text>
      <View style={styles.colors}>
        {HUES.map((option) => (
          <Pressable key={option.label} accessibilityRole="radio" accessibilityLabel={option.label}
            accessibilityState={{ checked: option.value === hue, disabled }} disabled={disabled}
            onPress={() => onHueChange(option.value)} style={[styles.colorChoice, option.value === hue && styles.colorSelected]}>
            <View style={[styles.swatch, option.value === null ? styles.autoSwatch : { backgroundColor: option.color }]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const createStyles = (p: Palette) => StyleSheet.create({
  wrap: { width: '100%', gap: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: p.text, fontSize: 13, fontWeight: '600' },
  shuffle: { color: p.accent, fontSize: 13, fontWeight: '600' },
  faces: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  face: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: p.border },
  selected: { borderColor: p.accent, borderWidth: 2, backgroundColor: p.surface },
  colors: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  colorChoice: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  colorSelected: { borderColor: p.text },
  swatch: { width: 24, height: 24, borderRadius: 12 },
  autoSwatch: { backgroundColor: '#64748b' },
});
