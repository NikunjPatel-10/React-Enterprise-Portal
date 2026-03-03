// useShortcutActions.ts
import { useEffect, useRef } from 'react';

type ShortcutMap = Record<string, () => void>;

export function useShortcutActions(shortcuts: ShortcutMap, baseCombo = { alt: true, key: 'v' }) {
  const isBaseComboActive = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect base combo: Alt + V (default)
      if (baseCombo.alt && e.altKey && e.key.toLowerCase() === baseCombo.key.toLowerCase()) {
        e.preventDefault();
        isBaseComboActive.current = true;

        // Reset after 1s
        setTimeout(() => {
          isBaseComboActive.current = false;
        }, 1000);
      }

      // Detect suffix key after base combo
      else if (isBaseComboActive.current) {
        const suffixKey = e.key.toLowerCase();
        const action = shortcuts[suffixKey];
        if (action) {
          e.preventDefault();
          isBaseComboActive.current = false;
          action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, baseCombo]);
}
