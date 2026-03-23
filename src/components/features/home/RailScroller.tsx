"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./best-of-stack.css";

export type RailSpec = {
  cardWidth: number;
  gap: number;
  railPaddingX: number;
};

type RailScrollerProps = {
  children: React.ReactNode;
  railLabel: string;
  spec: RailSpec;
  enableHorizontalWheel?: boolean;
  className?: string;
};

export const RailScroller: React.FC<RailScrollerProps> = ({
  children,
  railLabel,
  spec,
  enableHorizontalWheel = false,
  className,
}) => {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);
  const scrollStep = spec.cardWidth + spec.gap;

  const trackStyle = React.useMemo(
    () =>
      ({
        "--rail-card-w": `${spec.cardWidth}px`,
        "--rail-gap": `${spec.gap}px`,
        "--rail-padding-x": `${spec.railPaddingX}px`,
      }) as React.CSSProperties,
    [spec.cardWidth, spec.gap, spec.railPaddingX],
  );

  const updateScrollState = React.useCallback((element: HTMLDivElement) => {
    const maxLeft = Math.max(0, element.scrollWidth - element.clientWidth);
    const boundaryTolerance = 8;
    const trackRect = element.getBoundingClientRect();
    const railItems = element.querySelectorAll<HTMLElement>("[data-rail-item='true']");
    const firstItem = railItems.item(0);
    const lastItem = railItems.item(railItems.length - 1);
    const firstRect = firstItem?.getBoundingClientRect();
    const lastRect = lastItem?.getBoundingClientRect();
    const leftRemaining = Math.max(0, element.scrollLeft);
    const rightRemaining = Math.max(0, maxLeft - element.scrollLeft);

    const shouldShowLeft =
      leftRemaining > boundaryTolerance &&
      (firstRect ? firstRect.left < trackRect.left - boundaryTolerance : leftRemaining > boundaryTolerance);
    const shouldShowRight =
      rightRemaining > boundaryTolerance &&
      (lastRect ? lastRect.right > trackRect.right + boundaryTolerance : rightRemaining > boundaryTolerance);

    setCanScrollLeft(shouldShowLeft);
    setCanScrollRight(shouldShowRight);
  }, []);

  const calculateMetrics = React.useCallback(() => {
    const element = trackRef.current;
    if (!element) {
      return;
    }
    updateScrollState(element);
  }, [updateScrollState]);

  React.useEffect(() => {
    const element = trackRef.current;
    if (!element) {
      return;
    }

    const onScroll = () => updateScrollState(element);
    element.addEventListener("scroll", onScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      calculateMetrics();
    });
    resizeObserver.observe(element);

    window.addEventListener("resize", calculateMetrics);
    requestAnimationFrame(calculateMetrics);

    return () => {
      element.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", calculateMetrics);
      resizeObserver.disconnect();
    };
  }, [calculateMetrics, updateScrollState]);

  React.useEffect(() => {
    requestAnimationFrame(calculateMetrics);
  }, [children, calculateMetrics]);

  const handleTrackWheel = React.useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (!enableHorizontalWheel) {
        return;
      }
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return;
      }
      event.currentTarget.scrollBy({
        left: event.deltaY,
        behavior: "auto",
      });
      event.preventDefault();
    },
    [enableHorizontalWheel],
  );

  const scrollByDirection = React.useCallback(
    (direction: -1 | 1) => {
      const element = trackRef.current;
      if (!element) {
        return;
      }

      const step = scrollStep > 0 ? scrollStep : element.clientWidth * 0.8;
      const currentIndex = Math.round(element.scrollLeft / step);
      const nextIndex = currentIndex + direction;
      const target = Math.max(0, nextIndex * step);

      element.scrollTo({
        left: target,
        behavior: "smooth",
      });
    },
    [scrollStep],
  );

  const showControls = canScrollLeft || canScrollRight;

  return (
    <div className={`home-business-rail ${className ?? ""}`.trim()}>
      <div
        ref={trackRef}
        aria-label={railLabel}
        onWheel={handleTrackWheel}
        style={trackStyle}
        className="home-business-rail__track"
      >
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement(child)) {
            return null;
          }
          return (
            <div key={child.key ?? `rail-item-${index}`} data-rail-item="true" className="home-business-rail__item">
              {child}
            </div>
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className={`home-business-rail__edge-mask home-business-rail__edge-mask--left ${canScrollLeft ? "is-visible" : ""}`}
      />
      <div
        aria-hidden="true"
        className={`home-business-rail__edge-mask home-business-rail__edge-mask--right ${canScrollRight ? "is-visible" : ""}`}
      />
      {showControls && canScrollLeft ? (
        <button
          type="button"
          aria-label={`${railLabel} 向左滚动`}
          onClick={() => scrollByDirection(-1)}
          className="home-business-rail__control home-business-rail__control--left"
        >
          <ChevronLeft size={16} />
        </button>
      ) : null}
      {showControls && canScrollRight ? (
        <button
          type="button"
          aria-label={`${railLabel} 向右滚动`}
          onClick={() => scrollByDirection(1)}
          className="home-business-rail__control home-business-rail__control--right"
        >
          <ChevronRight size={16} />
        </button>
      ) : null}
    </div>
  );
};
