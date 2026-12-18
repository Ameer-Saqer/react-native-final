import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/**
 * True while the on-screen keyboard is open. The composer uses it to drop the extra space it
 * keeps for the Android navigation bar, which the keyboard already covers (no double gap).
 */
export function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}
