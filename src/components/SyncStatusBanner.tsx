import { StyleSheet, Text, View } from 'react-native';
import { useTriageStore } from '../store/triageStore';

export function SyncStatusBanner() {
  const isOnline = useTriageStore((state) => state.isOnline);
  const syncState = useTriageStore((state) => state.syncState);
  const pendingCount = useTriageStore((state) => state.pendingCount);

  let message = 'All records synced';
  let backgroundColor = '#1B5E20';

  if (!isOnline) {
    message =
      pendingCount > 0
        ? `Offline — ${pendingCount} record${pendingCount === 1 ? '' : 's'} queued`
        : 'Offline — submissions saved locally';
    backgroundColor = '#5D4037';
  } else if (syncState === 'syncing') {
    message = `Syncing ${pendingCount} record${pendingCount === 1 ? '' : 's'}…`;
    backgroundColor = '#1565C0';
  } else if (pendingCount > 0) {
    message = `${pendingCount} record${pendingCount === 1 ? '' : 's'} pending sync`;
    backgroundColor = '#E65100';
  } else if (syncState === 'error') {
    message = 'Sync failed — retrying on next attempt';
    backgroundColor = '#B71C1C';
  }

  return (
    <View style={[styles.banner, { backgroundColor }]} accessibilityRole="text">
      <View style={[styles.dot, { backgroundColor: isOnline ? '#69F0AE' : '#FFAB91' }]} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
});
