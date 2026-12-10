// Shared intake / edit form fields (R1, R3).
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { SegmentedControl } from '@/components/SegmentedControl';
import { WARRANTY_OPTIONS, WorkOrderInput } from '@/models/types';
import { FormErrors } from '@/utils/validation';

interface Props {
  value: WorkOrderInput;
  errors: FormErrors;
  onChange: <K extends keyof WorkOrderInput>(key: K, v: WorkOrderInput[K]) => void;
}

export function WorkOrderForm({ value, errors, onChange }: Props) {
  const field = (
    key: Exclude<keyof WorkOrderInput, 'warranty'>,
    label: string,
    placeholder: string,
    extra: Partial<React.ComponentProps<typeof TextInput>> = {}
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={`field-${key}`}
        style={[styles.input, errors[key] && styles.inputError]}
        value={value[key]}
        placeholder={placeholder}
        placeholderTextColor="#99A"
        onChangeText={(t) => onChange(key, t)}
        {...extra}
      />
      {errors[key] ? <Text style={styles.error}>{errors[key]}</Text> : null}
    </View>
  );

  return (
    <View>
      <Text style={styles.section}>Customer</Text>
      {field('customerName', 'Name *', 'Jane Doe', { autoCapitalize: 'words' })}
      {field('phone', 'Phone', '(801) 555-0142', { keyboardType: 'phone-pad' })}
      {field('email', 'Email', 'jane.doe@example.com', {
        keyboardType: 'email-address',
        autoCapitalize: 'none',
        autoCorrect: false,
      })}
      {errors.contact ? <Text style={[styles.error, { marginTop: -4 }]}>{errors.contact}</Text> : null}

      <Text style={styles.section}>Device</Text>
      {field('deviceMake', 'Make *', 'Apple')}
      {field('deviceModel', 'Model *', 'MacBook Pro 14"')}
      {field('problem', 'Problem *', 'Cracked screen', { multiline: true, style: [styles.input, styles.multiline, errors.problem && styles.inputError] })}

      <Text style={styles.label}>Warranty</Text>
      <SegmentedControl
        small
        options={WARRANTY_OPTIONS}
        value={value.warranty}
        onChange={(w) => onChange('warranty', w)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: 13,
    fontWeight: '400',
    color: '#6D6D72',
    textTransform: 'uppercase',
    marginTop: 18,
    marginBottom: 7,
    marginLeft: 4,
  },
  field: { marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '500', color: '#8E8E93', marginBottom: 4, marginLeft: 4 },
  input: {
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    backgroundColor: 'white',
    color: '#000',
  },
  multiline: { minHeight: 64, textAlignVertical: 'top' },
  inputError: { borderColor: '#FF3B30' },
  error: { color: '#FF3B30', fontSize: 13, marginTop: 4, marginLeft: 4, fontWeight: '500' },
});
