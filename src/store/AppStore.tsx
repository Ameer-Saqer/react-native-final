import { createContext, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { ActivityIndicator, AppState as RNAppState, StyleSheet, View } from 'react-native';
import type { AppAction, AppState } from '../types/models';
import { appReducer } from './reducer';
import { createInitialState } from './initialState';
import { restoreState, serializeState } from './persistence';
import { loadSavedState, saveState } from './storage';

// One store for the whole app: Context + useReducer.
// State and dispatch live in separate contexts, so components that only dispatch
// (e.g. a Send button) do not re-render when the state changes.
//
// Phase 8A: the store is still the single source of truth. Storage is only a copy of it:
// read once at start-up (HYDRATE) and written after changes.

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<Dispatch<AppAction> | null>(null);

const SAVE_DELAY_MS = 300; // groups quick changes (e.g. dragging the text-size slider) into one write

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const latest = useRef(state);
  latest.current = state;

  // 1. Restore once, before any screen is shown (so the right first screen appears).
  useEffect(() => {
    let active = true;
    loadSavedState().then(raw => {
      if (!active) return;
      dispatch({ type: 'HYDRATE', state: restoreState(raw, createInitialState()).state });
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Save after changes (only once restoring is finished, so the sample data never overwrites a save).
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => saveState(serializeState(state)), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state, hydrated]);

  // 3. Save at once when the app goes to the background (e.g. it may be closed from Recents).
  useEffect(() => {
    if (!hydrated) return;
    const sub = RNAppState.addEventListener('change', next => {
      if (next !== 'active') saveState(serializeState(latest.current));
    });
    return () => sub.remove();
  }, [hydrated]);

  if (!hydrated) {
    return (
      <View style={styles.loading} accessibilityLabel="Loading">
        <ActivityIndicator color="#3390EC" />
      </View>
    );
  }

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState(): AppState {
  const state = useContext(StateContext);
  if (!state) throw new Error('useAppState must be used inside <AppProvider>');
  return state;
}

export function useAppDispatch(): Dispatch<AppAction> {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error('useAppDispatch must be used inside <AppProvider>');
  return dispatch;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
});
