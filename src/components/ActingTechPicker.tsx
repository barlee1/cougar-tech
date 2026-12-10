// "Acting as" bar: which technician is using the app right now (shift handoff).
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useActingTech } from '@/context/ActingTechContext';
import { TECHS } from '@/models/types';

export function ActingTechPicker() {
  const { techName, setTechName } = useActingTech();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>Acting as</Text>
      {TECHS.map((t) => {
        const active = t.name === techName;
        return (
          <Pressable
            key={t.name}
            testID={`acting-${t.name}`}
            onPress={() => setTechName(t.name)}
            style={[styles.chip, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {t.name}
              {t.isAppleCertified ? ' (Apple)' : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'white',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#C6C6C8',
  },
  label: { fontSize: 13, color: '#8E8E93', fontWeight: '500', marginRight: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: '#E5E5EA',
  },
  chipActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  chipText: { fontSize: 15, fontWeight: '500', color: '#000' },
  chipTextActive: { color: 'white' },
});
