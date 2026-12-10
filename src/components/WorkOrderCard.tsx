import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WorkOrder, warrantyLabel } from '@/models/types';
import { FOLLOW_UP_COLORS, followUpStatus, formatAgo } from '@/utils/followUp';

interface Props {
  order: WorkOrder;
  now: number;
  onPress: () => void;
}

/** Tinted capsule like SwiftUI `.background(color.opacity(0.15), in: Capsule())`. */
function Pill({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: color + '22' }]}>
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

export function WorkOrderCard({ order, now, onPress }: Props) {
  const status = followUpStatus(order.lastContactedAt, now);
  const color = FOLLOW_UP_COLORS[status];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${order.customerName}, ${order.deviceMake} ${order.deviceModel}, last contact ${formatAgo(order.lastContactedAt, now)}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.6 }]}>
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {order.customerName}
          </Text>
          <Text style={styles.id}>#{order.id}  ›</Text>
        </View>
        <Text style={styles.device} numberOfLines={1}>
          {order.deviceMake} {order.deviceModel}
        </Text>
        <Text style={styles.problem} numberOfLines={1}>
          {order.problem}
        </Text>
        <View style={styles.badges}>
          <Pill text={`● ${formatAgo(order.lastContactedAt, now)}`} color={color} />
          <Pill
            text={warrantyLabel(order.warranty)}
            color={order.warranty === 'yes' ? '#007AFF' : '#8E8E93'}
          />
          <Pill
            text={`👤 ${order.assignedTech ?? 'Unassigned'}`}
            color={order.assignedTech ? '#5856D6' : '#8E8E93'}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 5,
    overflow: 'hidden',
  },
  stripe: { width: 5 },
  body: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '600', color: '#000', flex: 1 },
  id: { fontSize: 15, color: '#C7C7CC', fontWeight: '500' },
  device: { fontSize: 15, color: '#3C3C43' },
  problem: { fontSize: 15, color: '#8E8E93' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pill: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  pillText: { fontSize: 12.5, fontWeight: '600' },
});
