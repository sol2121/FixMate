import { StyleSheet, Text, View } from 'react-native';
import { fontFamily, getStatusStyle, radii, typography } from '../theme/tokens';

type StatusPillProps = {
  label: string;
  compact?: boolean;
};

export default function StatusPill({ label, compact = false }: StatusPillProps) {
  const tone = getStatusStyle(label);

  return (
    <View
      accessibilityLabel={`Status: ${label}`}
      style={[
        styles.pill,
        compact && styles.pillCompact,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
        },
      ]}
    >
      <Text style={[styles.icon, { color: tone.text }]}>{tone.icon}</Text>
      <Text style={[styles.text, { color: tone.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  icon: {
    fontFamily,
    fontSize: 11,
    fontWeight: '800',
  },
  text: {
    fontFamily,
    fontSize: typography.caption,
    fontWeight: '700',
  },
});
