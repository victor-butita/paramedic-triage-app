import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TriageStatus, TRIAGE_STATUSES } from '../types/triage';

interface StatusPickerProps {
  value: TriageStatus | null;
  onChange: (value: TriageStatus) => void;
}

export function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Status *</Text>
      <View style={styles.row}>
        {TRIAGE_STATUSES.map((status) => {
          const selected = value === status;
          return (
            <Pressable
              key={status}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(status)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={[styles.text, selected && styles.textSelected]}>
                {status}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  option: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  optionSelected: {
    borderColor: '#1565C0',
    backgroundColor: '#E3F2FD',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
  },
  textSelected: {
    color: '#0D47A1',
  },
});
