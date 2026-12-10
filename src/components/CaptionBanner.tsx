// Demo caption banner for the silent Loom recording. Pinned above every screen.
// Prev / Next step through the 8 demo steps; "Hide" collapses it to a small pill.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const DEMO_CAPTIONS = [
  'Cougar Tech Repair: a digital work order board that replaces the paper forms and pin board.',
  "Step 1: Create a work order for Jane Doe's MacBook Pro 14\" (cracked screen, under warranty).",
  'Step 2: Jane\'s order appears on the board in the Ready lane.',
  'Step 3: Acting as Alex (Tech A): move it to In Progress, assign it to Alex, and add a diagnostic log entry.',
  'Step 4: Shift change. Acting as Sam (Tech B): the yellow handoff box shows where Alex left off. Sam adds a note.',
  'Step 5: Apple escalation to Morgan is a bonus feature, not built (see PLAN.md → Scope).',
  'Step 6: Follow-up colors: green < 24h, amber 24–48h, red > 48h since last contact.',
  'Step 7: Move Jane to Contact Owner (timer resets), record a contact, then move to Complete.',
  'Step 8: Edit a field on an order, then delete an order (soft delete, log kept).',
  'Done! Data is stored in SQLite and survives an app restart.',
];

/** Lets "Reset demo data" rewind the captions to the start. */
export const captionControl = { reset: () => {} };

export function CaptionBanner() {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    captionControl.reset = () => {
      setIndex(0);
      setVisible(true);
    };
  }, []);

  if (!visible) {
    return (
      <Pressable
        onPress={() => setVisible(true)}
        style={[styles.pill, { top: insets.top + 2 }]}
        accessibilityLabel="Show demo captions">
        <Text style={styles.pillText}>CC</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 6 }]}>
      <Text style={styles.caption}>{DEMO_CAPTIONS[index]}</Text>
      <View style={styles.row}>
        <Pressable
          onPress={() => setIndex((i) => Math.max(0, i - 1))}
          style={[styles.btn, index === 0 && styles.disabled]}>
          <Text style={styles.btnText}>‹ Prev</Text>
        </Pressable>
        <Text style={styles.counter}>
          {index + 1}/{DEMO_CAPTIONS.length}
        </Text>
        <Pressable
          testID="captionNext"
          onPress={() => setIndex((i) => Math.min(DEMO_CAPTIONS.length - 1, i + 1))}
          style={[styles.btn, index === DEMO_CAPTIONS.length - 1 && styles.disabled]}>
          <Text style={styles.btnText}>Next ›</Text>
        </Pressable>
        <Pressable onPress={() => setVisible(false)} style={styles.btnGhost}>
          <Text style={styles.btnGhostText}>Hide</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#002E5D', // BYU navy
    paddingHorizontal: 14,
    paddingBottom: 8,
    borderBottomWidth: 3,
    borderBottomColor: '#FFC72C',
  },
  caption: { color: 'white', fontSize: 19, fontWeight: '700', lineHeight: 25 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 },
  btn: { backgroundColor: '#FFC72C', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 5 },
  btnText: { color: '#002E5D', fontWeight: '800', fontSize: 14 },
  disabled: { opacity: 0.4 },
  counter: { color: '#CFE0F2', fontWeight: '600' },
  btnGhost: { marginLeft: 'auto', paddingHorizontal: 8, paddingVertical: 5 },
  btnGhostText: { color: '#CFE0F2', fontSize: 13 },
  pill: {
    position: 'absolute',
    right: 10,
    zIndex: 10,
    backgroundColor: '#002E5D',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: { color: 'white', fontWeight: '800', fontSize: 11 },
});
