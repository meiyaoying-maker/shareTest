import { useCallback } from 'react';

export function useHapticFeedback() {
  const trigger = useCallback((type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') => {
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      switch (type) {
        case 'light':
          window.navigator.vibrate(10);
          break;
        case 'medium':
          window.navigator.vibrate(20);
          break;
        case 'heavy':
          window.navigator.vibrate(50);
          break;
        case 'success':
          window.navigator.vibrate([10, 30, 10]);
          break;
        case 'warning':
          window.navigator.vibrate([20, 50, 20]);
          break;
        case 'error':
          window.navigator.vibrate([50, 100, 50, 100]);
          break;
        default:
          window.navigator.vibrate(10);
      }
    }
    // Also log to console for debugging in environments without vibration support
    console.log(`[Haptic Feedback] ${type}`);
  }, []);

  return { trigger };
}
