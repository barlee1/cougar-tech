// VIEW: New Work Order intake form (R1).
import { router } from 'expo-router';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { WorkOrderForm } from '@/components/WorkOrderForm';
import { useNewOrderViewModel } from '@/viewmodels/useNewOrderViewModel';

export default function NewOrderScreen() {
  const vm = useNewOrderViewModel();

  const onSave = () => {
    const id = vm.save();
    if (id !== null) router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={140}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled">
        <WorkOrderForm value={vm.input} errors={vm.errors} onChange={vm.setField} />
        <Pressable testID="saveOrder" style={styles.save} onPress={onSave}>
          <Text style={styles.saveText}>Save Work Order</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  save: {
    marginTop: 28,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveText: { color: 'white', fontSize: 17, fontWeight: '600' },
});
