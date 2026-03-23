import { useRef, useCallback } from 'react';

export const useAnticipatoryLoading = (onAnticipate: () => void) => {
  const lastMousePos = useRef<{ x: number, y: number, time: number } | null>(null);
  const anticipationTriggered = useRef(false);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (anticipationTriggered.current) return;

    const currentPos = { x: e.clientX, y: e.clientY, time: Date.now() };
    
    if (lastMousePos.current) {
      const dt = currentPos.time - lastMousePos.current.time;
      if (dt > 0) {
        const dx = currentPos.x - lastMousePos.current.x;
        const dy = currentPos.y - lastMousePos.current.y;
        const speed = Math.sqrt(dx * dx + dy * dy) / dt;

        // If mouse is moving slowly over the element, or has stopped,
        // it's a strong signal they are reading/about to click.
        // We trigger anticipation if speed is below a threshold after entering.
        if (speed < 0.5) {
          anticipationTriggered.current = true;
          onAnticipate();
        }
      }
    }
    
    lastMousePos.current = currentPos;
  }, [onAnticipate]);

  const handleMouseEnter = useCallback(() => {
    anticipationTriggered.current = false;
    lastMousePos.current = null;
  }, []);

  return {
    handleMouseMove,
    handleMouseEnter
  };
};
