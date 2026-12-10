// iOS-style segmented control (mirrors SwiftUI Picker(.segmented)).
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props<T extends string> {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  small?: boolean;
}

export function SegmentedControl<T extends string>({ options, value, onChange, small }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            testID={`seg-${o.key}`}
            onPress={() => onChange(o.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.seg, active && styles.segActive]}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.text, small && styles.textSmall, active && styles.textActive]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: '#E3E3E8',
    borderRadius: 9,
    padding: 2,
  },
  seg: { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 7 },
  segActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  text: { fontSize: 14, fontWeight: '500', color: '#000' },
  textSmall: { fontSize: 13 },
  textActive: { fontWeight: '600' },
});
