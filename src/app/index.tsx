// VIEW: 4-lane board (R2). Segmented lane tabs with counts + cards.
import { Stack, router } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { SegmentedControl } from '@/components/SegmentedControl';
import { WorkOrderCard } from '@/components/WorkOrderCard';
import { useBoardViewModel } from '@/viewmodels/useBoardViewModel';

export default function BoardScreen() {
  const vm = useBoardViewModel();

  const confirmReset = () =>
    Alert.alert('Reset demo data?', 'Deletes everything and restores the seed orders.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset data', style: 'destructive', onPress: vm.resetDemo },
    ]);

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable testID="resetDemo" onPress={confirmReset} hitSlop={8}>
              <Text style={styles.reset}>Reset</Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable testID="newOrder" onPress={() => router.push('/new')} hitSlop={8}>
              <Text style={styles.newBtn}>+ New</Text>
            </Pressable>
          ),
        }}
      />
      <View style={styles.tabs}>
        <SegmentedControl
          small
          options={vm.laneTabs}
          value={vm.selectedLane}
          onChange={vm.setSelectedLane}
        />
      </View>
      <View style={styles.legend}>
        <Text style={[styles.legendItem, { color: '#34C759' }]}>● &lt;24h</Text>
        <Text style={[styles.legendItem, { color: '#FF9500' }]}>● 24–48h</Text>
        <Text style={[styles.legendItem, { color: '#FF3B30' }]}>● &gt;48h</Text>
      </View>
      <FlatList
        data={vm.laneOrders}
        keyExtractor={(o) => String(o.id)}
        renderItem={({ item }) => (
          <WorkOrderCard
            order={item}
            now={vm.now}
            onPress={() => router.push({ pathname: '/order/[id]', params: { id: String(item.id) } })}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No work orders in this lane.</Text>}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  tabs: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  legend: { flexDirection: 'row', gap: 14, paddingHorizontal: 20, paddingBottom: 6 },
  legendItem: { fontSize: 13, fontWeight: '500' },
  empty: { textAlign: 'center', marginTop: 40, color: '#8E8E93', fontSize: 15 },
  newBtn: { color: '#007AFF', fontSize: 17, fontWeight: '600' },
  reset: { color: '#8E8E93', fontSize: 15 },
});
