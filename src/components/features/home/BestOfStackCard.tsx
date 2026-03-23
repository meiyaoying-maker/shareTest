"use client";

import React from "react";

export type BestOfStackTheme = {
  color1: string;
  color2: string;
  color3: string;
  color4: string;
  colorBase: string;
  card2Edge: string;
  card3Edge: string;
};

type BestOfStackCardProps = {
  title: string;
  theme: BestOfStackTheme;
  onClick: () => void;
  actionId: string;
};

const DEFAULT_POINTER = { x: 50, y: 50 };

export const BestOfStackCard: React.FC<BestOfStackCardProps> = ({
  title,
  theme,
  onClick,
  actionId,
}) => {
  const stackRef = React.useRef<HTMLDivElement>(null);
  const trackingTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pointer, setPointer] = React.useState(DEFAULT_POINTER);
  const [isTracking, setIsTracking] = React.useState(false);

  const clearTrackingTimer = React.useCallback(() => {
    if (trackingTimerRef.current) {
      clearTimeout(trackingTimerRef.current);
      trackingTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => () => clearTrackingTimer(), [clearTrackingTimer]);

  const handleMouseEnter = () => {
    clearTrackingTimer();
    trackingTimerRef.current = setTimeout(() => {
      setIsTracking(true);
    }, 300);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = (stackRef.current ?? event.currentTarget).getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPointer({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const handleMouseLeave = () => {
    clearTrackingTimer();
    setIsTracking(false);
    setPointer(DEFAULT_POINTER);
  };

  const themeStyle = {
    "--mx": `${pointer.x}%`,
    "--my": `${pointer.y}%`,
    "--color-1": theme.color1,
    "--color-2": theme.color2,
    "--color-3": theme.color3,
    "--color-4": theme.color4,
    "--color-base": theme.colorBase,
    "--card2-edge": theme.card2Edge,
    "--card3-edge": theme.card3Edge,
  } as React.CSSProperties;

  return (
    <button
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-action-id={actionId}
      className="bestof-stack-trigger"
    >
      <div ref={stackRef} style={themeStyle} className={`bestof-stack-shell ${isTracking ? "tracking" : ""}`}>
        <div className="bestof-stack-card bestof-stack-layer-3">
          <div className="bestof-stack-bg" />
          <div className="bestof-stack-noise" />
          <div className="bestof-stack-glare" />
        </div>

        <div className="bestof-stack-card bestof-stack-layer-2">
          <div className="bestof-stack-bg" />
          <div className="bestof-stack-noise" />
          <div className="bestof-stack-glare" />
        </div>

        <div className="bestof-stack-card bestof-stack-layer-1">
          <div className="bestof-stack-bg" />
          <div className="bestof-stack-noise" />
          <div className="bestof-stack-glare" />
          <span className="bestof-stack-top-title">{title}</span>
        </div>
      </div>

      <div className="bestof-stack-meta">
        <p className="bestof-stack-title">{title}</p>
      </div>
    </button>
  );
};
