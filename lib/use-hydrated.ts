import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False during server render and hydration, true afterwards
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
