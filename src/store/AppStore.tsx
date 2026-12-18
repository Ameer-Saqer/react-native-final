import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import type { AppAction, AppState } from '../types/models';
import { appReducer } from './reducer';
import { createInitialState } from './initialState';

// One store for the whole app: Context + useReducer.
// State and dispatch live in separate contexts, so components that only dispatch
// (e.g. a Send button) do not re-render when the state changes.

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<Dispatch<AppAction> | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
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
