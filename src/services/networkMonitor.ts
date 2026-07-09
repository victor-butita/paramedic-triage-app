import NetInfo, { NetInfoSubscription } from '@react-native-community/netinfo';

export interface NetworkMonitor {
  isOnline(): Promise<boolean>;
  subscribe(
    onOnline: () => void,
    onOffline?: () => void,
  ): () => void;
}

export function createNetworkMonitor(): NetworkMonitor {
  let subscription: NetInfoSubscription | null = null;

  return {
    async isOnline(): Promise<boolean> {
      const state = await NetInfo.fetch();
      return state.isConnected === true && state.isInternetReachable !== false;
    },

    subscribe(onOnline: () => void, onOffline?: () => void): () => void {
      subscription?.();

      subscription = NetInfo.addEventListener((state) => {
        const online =
          state.isConnected === true && state.isInternetReachable !== false;

        if (online) {
          onOnline();
        } else {
          onOffline?.();
        }
      });

      return () => {
        subscription?.();
        subscription = null;
      };
    },
  };
}

export const networkMonitor = createNetworkMonitor();
