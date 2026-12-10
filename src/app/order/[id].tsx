// VIEW: Work Order Detail — edit & move (R3), delete (R4), log (R5), follow-up (R6).
import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SegmentedControl } from '@/components/SegmentedControl';
import { WorkOrderForm } from '@/components/WorkOrderForm';
import { LANES, LogEntry, TECHS, laneLabel, warrantyLabel } from '@/models/types';
import { FOLLOW_UP_COLORS, formatAgo, formatTimestamp } from '@/utils/followUp';
import { useWorkOrderDetailViewModel } from '@/viewmodels/useWorkOrderDetailViewModel';

const STATUS_TEXT = { green: 'On track', amber: 'Call soon', red: 'OVERDUE (> 48h)' };

export default function WorkOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useWorkOrderDetailViewModel(Number(id));
  const o = vm.order;

  if (!o) {
    return (
      <View style={styles.center}>
        <Text>Work order not found.</Text>
      </View>
    );
  }

  const color = FOLLOW_UP_COLORS[vm.status];

  const confirmDelete = () =>
    Alert.alert(
      `Delete order #${o.id}?`,
      `${o.customerName} · ${o.deviceMake} ${o.deviceModel}\nIt will be removed from the board (archived, log kept).`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            vm.deleteOrder();
            router.back();
          },
        },
      ]
    );

  const confirmPickup = () =>
    Alert.alert('Customer picked up?', 'This archives the order and stops the follow-up timer.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Picked up',
        onPress: () => {
          vm.markPickedUp();
          router.back();
        },
      },
    ]);

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={140}>
      <Stack.Screen
        options={{
          title: `Order #${o.id}`,
          headerRight: () =>
            vm.editing ? null : (
              <Pressable testID="editOrder" onPress={vm.startEdit} hitSlop={8}>
                <Text style={styles.headerBtn}>Edit</Text>
              </Pressable>
            ),
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ padding: 14, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled">
        {/* ---------- Shift handoff (Bonus B1) ---------- */}
        <View style={styles.handoff}>
          <Text style={styles.handoffTitle}>SHIFT HANDOFF · WHERE THE LAST PERSON LEFT OFF</Text>
          {vm.lastNote ? (
            <>
              <Text style={styles.handoffMeta}>
                {vm.lastNote.techName} · {formatAgo(vm.lastNote.createdAt, vm.now)} ·{' '}
                {laneLabel(o.lane)}
              </Text>
              <Text style={styles.handoffNote}>“{vm.lastNote.note}”</Text>
            </>
          ) : (
            <Text style={styles.handoffMeta}>No notes yet. Add the first log entry below.</Text>
          )}
        </View>

        {/* ---------- Details / Edit ---------- */}
        {vm.editing && vm.draft ? (
          <View style={styles.card}>
            <WorkOrderForm value={vm.draft} errors={vm.errors} onChange={vm.setDraftField} />
            <View style={styles.row}>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={vm.cancelEdit}>
                <Text style={styles.btnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable testID="saveEdit" style={[styles.btn, styles.btnPrimary]} onPress={vm.saveEdit}>
                <Text style={styles.btnText}>Save changes</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.name}>{o.customerName}</Text>
            <Text style={styles.meta}>{o.phone ?? 'No phone'}  ·  {o.email ?? 'No email'}</Text>
            <Text style={styles.device}>
              {o.deviceMake} {o.deviceModel}
            </Text>
            <Text style={styles.problem}>{o.problem}</Text>
            <Text style={[styles.warranty, o.warranty === 'yes' && { color: '#007AFF' }]}>
              Warranty: {warrantyLabel(o.warranty)}
            </Text>
          </View>
        )}

        {/* ---------- Lane (R3) ---------- */}
        <Text style={styles.section}>Lane</Text>
        <SegmentedControl
          small
          options={LANES.map((l) => ({ key: l.key, label: l.short }))}
          value={o.lane}
          onChange={vm.moveTo}
        />

        {/* ---------- Assigned tech (Bonus B2) ---------- */}
        <Text style={styles.section}>Assigned technician (label on the computer)</Text>
        <SegmentedControl
          small
          options={[
            { key: 'none', label: 'Unassigned' },
            ...TECHS.map((t) => ({ key: t.name, label: t.name })),
          ]}
          value={o.assignedTech ?? 'none'}
          onChange={vm.assignTo}
        />

        {/* ---------- Follow-up (R6) ---------- */}
        <Text style={styles.section}>Follow-up</Text>
        <View style={[styles.followUp, { borderColor: color }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.followUpStatus, { color }]}>● {STATUS_TEXT[vm.status]}</Text>
            <Text style={styles.followUpSub}>Last contact: {vm.lastContactLabel}</Text>
          </View>
          <Pressable testID="recordContact" style={[styles.btn, { backgroundColor: color }]} onPress={vm.contactCustomer}>
            <Text style={styles.btnText}>📞 Record contact</Text>
          </Pressable>
        </View>

        {/* ---------- Technician log (R5) ---------- */}
        <Text style={styles.section}>Technician log</Text>
        <View style={styles.card}>
          <Text style={styles.addAs}>Add note as {vm.techName}</Text>
          <TextInput
            testID="noteInput"
            style={[styles.noteInput, vm.noteError && { borderColor: '#FF3B30' }]}
            value={vm.noteText}
            onChangeText={vm.setNoteText}
            placeholder="Where did you leave off?"
            placeholderTextColor="#99A"
            multiline
          />
          {vm.noteError ? <Text style={styles.error}>{vm.noteError}</Text> : null}
          <Pressable testID="addNote" style={[styles.btn, styles.btnPrimary, { marginTop: 8 }]} onPress={vm.submitNote}>
            <Text style={styles.btnText}>Add log entry</Text>
          </Pressable>
        </View>
        {vm.log.map((entry) => (
          <LogRow key={entry.id} entry={entry} now={vm.now} />
        ))}

        {/* ---------- Archive (R4, E5) ---------- */}
        <View style={[styles.row, { marginTop: 24 }]}>
          {o.lane === 'complete' ? (
            <Pressable style={[styles.btn, styles.btnPickup]} onPress={confirmPickup}>
              <Text style={styles.btnText}>✓ Picked up</Text>
            </Pressable>
          ) : null}
          <Pressable testID="deleteOrder" style={[styles.btn, styles.btnDanger]} onPress={confirmDelete}>
            <Text style={[styles.btnText, { color: '#FF3B30' }]}>Delete Order</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function LogRow({ entry, now }: { entry: LogEntry; now: number }) {
  const isNote = entry.kind === 'note';
  return (
    <View style={[styles.logRow, !isNote && styles.logRowAuto]}>
      <View style={styles.logHeader}>
        <Text style={styles.logTech}>{entry.techName}</Text>
        <Text style={styles.logTime}>
          {formatTimestamp(entry.createdAt)} · {formatAgo(entry.createdAt, now)}
        </Text>
      </View>
      <Text style={[styles.logNote, !isNote && styles.logNoteAuto]}>{entry.note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Apple HIG: systemGroupedBackground, inset-grouped white cards, SF text styles.
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerBtn: { color: '#007AFF', fontSize: 17, fontWeight: '600' },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 16, gap: 3 },
  handoff: {
    backgroundColor: '#FFF8E6',
    borderLeftColor: '#FF9500',
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  handoffTitle: { fontSize: 12, fontWeight: '600', color: '#C93400', letterSpacing: 0.3 },
  handoffMeta: { fontSize: 15, fontWeight: '600', color: '#000', marginTop: 4 },
  handoffNote: { fontSize: 17, color: '#3C3C43', marginTop: 4 },
  name: { fontSize: 28, fontWeight: '700', color: '#000' },
  meta: { fontSize: 15, color: '#8E8E93' },
  device: { fontSize: 17, fontWeight: '600', color: '#000', marginTop: 8 },
  problem: { fontSize: 17, color: '#3C3C43' },
  warranty: { fontSize: 15, fontWeight: '500', color: '#8E8E93', marginTop: 6 },
  section: {
    fontSize: 13,
    fontWeight: '400',
    color: '#6D6D72',
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 7,
    marginLeft: 16,
  },
  followUp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  followUpStatus: { fontSize: 17, fontWeight: '600' },
  followUpSub: { fontSize: 15, color: '#8E8E93', marginTop: 2 },
  row: { flexDirection: 'row', gap: 12, marginTop: 12 },
  btn: { borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center' },
  btnPrimary: { backgroundColor: '#007AFF', flex: 1 },
  btnGhost: { backgroundColor: '#E5E5EA', flex: 1 },
  btnDanger: { backgroundColor: '#FF3B3018', flex: 1 },
  btnPickup: { backgroundColor: '#34C759', flex: 1 },
  btnText: { color: 'white', fontWeight: '600', fontSize: 17 },
  btnGhostText: { color: '#007AFF', fontWeight: '600', fontSize: 17 },
  addAs: { fontSize: 13, fontWeight: '500', color: '#8E8E93', marginBottom: 6 },
  noteInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 12,
    fontSize: 17,
    minHeight: 64,
    textAlignVertical: 'top',
    color: '#000',
  },
  error: { color: '#FF3B30', fontSize: 13, marginTop: 4, fontWeight: '500' },
  logRow: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  logRowAuto: { backgroundColor: 'transparent', paddingVertical: 6 },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  logTech: { fontWeight: '600', fontSize: 15, color: '#007AFF' },
  logTime: { fontSize: 13, color: '#8E8E93' },
  logNote: { fontSize: 17, color: '#000' },
  logNoteAuto: { color: '#8E8E93', fontSize: 15 },
});
