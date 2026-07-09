import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  PRIORITY_LABELS,
  PRIORITY_LEVELS,
  PriorityLevel,
} from '../types/triage';
import { isCriticalPriority } from '../utils/validation';

interface PriorityPickerProps {
  value: PriorityLevel | null;
  onChange: (value: PriorityLevel) => void;
}

function getPriorityColors(level: PriorityLevel) {
  switch (level) {
    case 1:
      return { bg: '#B71C1C', border: '#FF1744', text: '#FFFFFF' };
    case 2:
      return { bg: '#E65100', border: '#FF6D00', text: '#FFFFFF' };
    case 3:
      return { bg: '#F9A825', border: '#FBC02D', text: '#212121' };
    case 4:
      return { bg: '#558B2F', border: '#7CB342', text: '#FFFFFF' };
    case 5:
      return { bg: '#455A64', border: '#78909C', text: '#FFFFFF' };
  }
}

export function PriorityPicker({ value, onChange }: PriorityPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Priority Level *</Text>
      <View style={styles.grid}>
        {PRIORITY_LEVELS.map((level) => {
          const colors = getPriorityColors(level);
          const selected = value === level;
          const critical = isCriticalPriority(level);

          return (
            <Pressable
              key={level}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(level)}
              style={[
                styles.option,
                {
                  backgroundColor: selected ? colors.bg : '#F5F5F5',
                  borderColor: selected ? colors.border : '#E0E0E0',
                },
                critical && styles.criticalOption,
                selected && critical && styles.criticalSelected,
              ]}
            >
              <Text
                style={[
                  styles.level,
                  { color: selected ? colors.text : '#424242' },
                  critical && !selected && styles.criticalLevelText,
                ]}
              >
                P{level}
              </Text>
              <Text
                style={[
                  styles.caption,
                  { color: selected ? colors.text : '#616161' },
                ]}
                numberOfLines={2}
              >
                {PRIORITY_LABELS[level]}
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
  grid: {
    gap: 10,
  },
  option: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    minHeight: 64,
    justifyContent: 'center',
  },
  criticalOption: {
    borderWidth: 2,
  },
  criticalSelected: {
    shadowColor: '#B71C1C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  level: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
  criticalLevelText: {
    color: '#B71C1C',
    fontWeight: '800',
  },
  caption: {
    fontSize: 13,
    fontWeight: '500',
  },
});
