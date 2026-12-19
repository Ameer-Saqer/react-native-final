// The only file that touches the device storage. Every call is wrapped so that a storage
// failure never crashes the app — the demo simply starts from the sample data instead.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from './persistence';

export async function loadSavedState(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function saveState(serialized: string): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Not fatal: the app keeps working; the change is just not kept after a reload.
  }
}

/** Removes only this project's key (never AsyncStorage.clear()). */
export async function clearSavedState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
