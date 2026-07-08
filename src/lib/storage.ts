import type { StoredState } from "@/types";

const storageKey = "live-copy-rotator-state-v2";

type SaveStoredStateOptions = {
  allowHistoryReset?: boolean;
};

export function loadStoredState(): StoredState | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredState;
  } catch {
    return null;
  }
}

export function saveStoredState(state: StoredState, options: SaveStoredStateOptions = {}) {
  if (typeof window === "undefined") return;

  const previous = loadStoredState();
  const shouldPreserveHistory =
    !options.allowHistoryReset &&
    state.history.length === 0 &&
    Boolean(previous?.history?.length);

  const nextState = shouldPreserveHistory
    ? {
        ...state,
        history: previous?.history ?? [],
        currentBlock: state.currentBlock || previous?.currentBlock || ""
      }
    : state;

  window.localStorage.setItem(storageKey, JSON.stringify(nextState));
}

export function clearStoredState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(storageKey);
}
