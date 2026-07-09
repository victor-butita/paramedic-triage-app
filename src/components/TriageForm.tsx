import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PriorityPicker } from './PriorityPicker';
import { StatusPicker } from './StatusPicker';
import { SyncStatusBanner } from './SyncStatusBanner';
import { useTriageStore } from '../store/triageStore';
import { isCriticalPriority } from '../utils/validation';

export function TriageForm() {
  const patientName = useTriageStore((state) => state.patientName);
  const conditionDescription = useTriageStore((state) => state.conditionDescription);
  const priorityLevel = useTriageStore((state) => state.priorityLevel);
  const status = useTriageStore((state) => state.status);
  const validationErrors = useTriageStore((state) => state.validationErrors);
  const submitMessage = useTriageStore((state) => state.submitMessage);
  const records = useTriageStore((state) => state.records);

  const setPatientName = useTriageStore((state) => state.setPatientName);
  const setConditionDescription = useTriageStore((state) => state.setConditionDescription);
  const setPriorityLevel = useTriageStore((state) => state.setPriorityLevel);
  const setStatus = useTriageStore((state) => state.setStatus);
  const submitTriage = useTriageStore((state) => state.submitTriage);

  const critical = isCriticalPriority(priorityLevel ?? undefined);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SyncStatusBanner />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Paramedic Triage Intake</Text>
        </View>

        <View
          style={[
            styles.formCard,
            critical && styles.formCardCritical,
          ]}
        >
          <View style={styles.field}>
            <Text style={styles.label}>Patient Name *</Text>
            <TextInput
              value={patientName}
              onChangeText={setPatientName}
              placeholder="e.g. Jane Doe"
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Condition Description *</Text>
            <TextInput
              value={conditionDescription}
              onChangeText={setConditionDescription}
              placeholder="Brief clinical summary"
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <PriorityPicker value={priorityLevel} onChange={setPriorityLevel} />
          <StatusPicker value={status} onChange={setStatus} />

          {validationErrors.length > 0 && (
            <View style={styles.errorBox}>
              {validationErrors.map((error) => (
                <Text key={error} style={styles.errorText}>
                  • {error}
                </Text>
              ))}
            </View>
          )}

          {submitMessage && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{submitMessage}</Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={() => void submitTriage()}
            style={({ pressed }) => [
              styles.submitButton,
              critical && styles.submitButtonCritical,
              pressed && styles.submitPressed,
            ]}
          >
            <Text style={styles.submitText}>Submit Triage</Text>
          </Pressable>
        </View>

        {records.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentTitle}>Recent Submissions</Text>
            {records.slice(0, 5).map((record) => (
              <View key={record.id} style={styles.recordRow}>
                <View style={styles.recordMain}>
                  <Text style={styles.recordName}>{record.patientName}</Text>
                  <Text style={styles.recordMeta}>
                    P{record.priorityLevel} · {record.status}
                  </Text>
                </View>
                <View
                  style={[
                    styles.syncBadge,
                    record.syncStatus === 'synced'
                      ? styles.syncedBadge
                      : styles.pendingBadge,
                  ]}
                >
                  <Text style={styles.syncBadgeText}>
                    {record.syncStatus === 'synced' ? 'Synced' : 'Queued'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#ECEFF1',
  },
  scroll: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A237E',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 18,
    borderWidth: 1,
    borderColor: '#CFD8DC',
  },
  formCardCritical: {
    borderColor: '#EF5350',
    borderWidth: 2,
    backgroundColor: '#FFF8F8',
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  input: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 17,
    backgroundColor: '#FAFAFA',
    minHeight: 52,
  },
  textArea: {
    minHeight: 110,
    paddingTop: 14,
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
    fontWeight: '500',
  },
  successBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    padding: 12,
  },
  successText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#1565C0',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonCritical: {
    backgroundColor: '#C62828',
  },
  submitPressed: {
    opacity: 0.85,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  recentSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#CFD8DC',
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#37474F',
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ECEFF1',
  },
  recordMain: {
    flex: 1,
    gap: 2,
  },
  recordName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#263238',
  },
  recordMeta: {
    fontSize: 13,
    color: '#78909C',
  },
  syncBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  syncedBadge: {
    backgroundColor: '#E8F5E9',
  },
  pendingBadge: {
    backgroundColor: '#FFF3E0',
  },
  syncBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#37474F',
  },
});
