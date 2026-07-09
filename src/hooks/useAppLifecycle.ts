import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useTriageStore } from '../store/triageStore';

export function useAppLifecycle(): void {
  const triggerSync = useTriageStore((state) => state.triggerSync);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void triggerSync();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [triggerSync]);
}
