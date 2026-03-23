import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Eye, BookOpen, FileEdit, Bookmark, Heart, Search, TrendingUp } from "lucide-react";

export type DashboardHeaderProps = {
  totalViews: number;
  totalLikes: number;
  totalSaves: number;
  publishedCount: number;
  draftCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
};

const TREND_DATA = {
  views:     [1200, 1350, 1250, 1600, 1900, 2100, 2400, 2800, 3200, 3800],
  published: [1,   1,   2,   2,   3,   4,   5,   6,   7,   8  ],
  drafts:    [3,   4,   3,   5,   4,   6,   5,   7,   6,   5  ],
  saves:     [22,  35,  41,  38,  55,  60,  72,  68,  80,  88 ],
  likes:     [150, 180, 170, 220, 260, 310, 380, 420, 490, 560],
};

function buildSmoothPath(
  data: number[],
  width: number,
  height: number
): string {
  if (data.length < 2) return '';
  
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  
  // Map data to SVG coordinates
  const points = data.map((val, i) => ({
    x: i * stepX,
    y: height - ((val - min) / range) * (height * 0.85) - (height * 0.075),
  }));
  
  // Build smooth cubic bezier path using control points
  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    
    // Catmull-Rom tension factor: 0.2 = smooth, 0 = straight
    const tension = 0.2;
    
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  
  return path;
}

function getPointCoords(
  data: number[],
  index: number,
  width: number,
  height: number
): { x: number; y: number } {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  return {
    x: index * stepX,
    y: height - ((data[index] - min) / range) * (height * 0.85) - (height * 0.075),
  };
}

const AnimatedNumber = ({ value }: { value: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    const duration = 1000;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      setDisplayValue(Math.min(value, Math.round(progress * value)));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return <>{displayValue.toLocaleString()}</>;
};

const StatCard = ({ 
  stat, 
  cardKey, 
  currentValue,
  hoveredCard,
  setHoveredCard,
  hoverIndex,
  setHoverIndex
}: { 
  stat: any, 
  cardKey: string, 
  currentValue: number,
  hoveredCard: string | null,
  setHoveredCard: (val: string | null) => void,
  hoverIndex: number,
  setHoverIndex: (val: number) => void
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const baseData = TREND_DATA[cardKey as keyof typeof TREND_DATA];
  const trendData = [...baseData];
  trendData[9] = currentValue; // Ensure last value matches current

  const first = trendData[0];
  const last = trendData[9];
  const percentChange = Math.round(((last - first) / (first || 1)) * 100);
  const changeText = percentChange >= 0 ? `+${percentChange}%` : `${percentChange}%`;

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ 
        y: -6, 
        scale: 1.02,
        rotateX: 3,
        rotateY: -3,
      }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
      className="flex-1 relative rounded-2xl border backdrop-blur-md cursor-default overflow-hidden"
      style={{ 
        minHeight: '140px',
        background: "rgba(255,255,255,0.05)",
        borderColor: isHovered ? `${stat.accentColor}59` : "rgba(255,255,255,0.07)",
        boxShadow: isHovered ? `0 8px 32px -8px ${stat.accentColor}30` : "none",
        transition: "border-color 250ms ease, box-shadow 250ms ease",
        transformStyle: 'preserve-3d',
        transformOrigin: 'center center',
      }}
    >
      <div className="px-4 pt-4 pb-12 flex flex-col h-full">
        <div className="flex flex-row items-start justify-between">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `${stat.accentColor}1F` }}
          >
            <stat.icon className="w-5 h-5" color={stat.accentColor} />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-2xl font-bold text-[#ffffff] leading-none">
              <AnimatedNumber value={currentValue} />
            </span>
            <span className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {stat.label}
            </span>
          </div>
        </div>

        <div className="flex flex-row items-center gap-1 mt-1">
          <TrendingUp className="w-3 h-3" color={stat.accentColor} />
          <span className="text-xs font-medium" style={{ color: stat.accentColor }}>
            {changeText}
          </span>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
            近 10 天
          </span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full" style={{ height: '40px' }}>
        <svg
          width="100%"
          height="40"
          viewBox="0 0 200 40"
          preserveAspectRatio="none"
          style={{ overflow: 'visible', cursor: 'crosshair' }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const svgX = ((e.clientX - rect.left) / rect.width) * 200;
            const stepX = 200 / (trendData.length - 1);
            const rawIndex = svgX / stepX;
            const clampedIndex = Math.max(0, Math.min(
              trendData.length - 1, 
              Math.round(rawIndex)
            ));
            setHoverIndex(clampedIndex);
            setHoveredCard(cardKey);
          }}
          onMouseLeave={() => {
            setHoveredCard(null);
          }}
        >
          <defs>
            <linearGradient id={`grad-${cardKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stat.accentColor} stopOpacity="0.3" />
              <stop offset="100%" stopColor={stat.accentColor} stopOpacity="0" />
            </linearGradient>
            <style>{`
              @keyframes fadeInHover {
                from { opacity: 0; }
                to   { opacity: 1; }
              }
            `}</style>
          </defs>

          {/* Gradient fill */}
          <path
            d={buildSmoothPath(trendData, 200, 36) + ' L 200 40 L 0 40 Z'}
            fill={`url(#grad-${cardKey})`}
          />

          {/* Smooth sparkline stroke */}
          <path
            d={buildSmoothPath(trendData, 200, 36)}
            fill="none"
            stroke={stat.accentColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glowing dot at the LAST data point (always visible) */}
          <circle
            cx={getPointCoords(trendData, trendData.length - 1, 200, 36).x}
            cy={getPointCoords(trendData, trendData.length - 1, 200, 36).y}
            r={hoveredCard === cardKey && hoverIndex === trendData.length - 1 ? 4.5 : 3}
            fill={stat.accentColor}
            style={{
              filter: `drop-shadow(0 0 5px ${stat.accentColor})`,
              transition: 'r 150ms ease',
            }}
          />

          {/* ── HOVER OVERLAY (only renders when this card is hovered) ── */}
          {hoveredCard === cardKey && (() => {
            const hoverPoint = getPointCoords(trendData, hoverIndex, 200, 36);
            const hoverValue = trendData[hoverIndex];
            const dayLabel = `第 ${hoverIndex + 1} 天`;
            
            // Tooltip X position: flip to left if near right edge
            const tooltipX = hoverPoint.x > 150 ? hoverPoint.x - 70 : hoverPoint.x + 8;
            const tooltipY = hoverPoint.y - 28;
            
            return (
              <g style={{ 
                opacity: 1,
                animation: 'fadeInHover 120ms ease-out forwards'
              }}>
                {/* Vertical crosshair line */}
                <line
                  x1={hoverPoint.x}
                  y1={-4}
                  x2={hoverPoint.x}
                  y2={40}
                  stroke={stat.accentColor}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.5"
                  style={{ 
                    transition: 'x1 80ms ease-out, x2 80ms ease-out',
                  }}
                />

                {/* Intersection circle — larger, with ring */}
                <circle
                  cx={hoverPoint.x}
                  cy={hoverPoint.y}
                  r="5"
                  fill="rgba(0,0,0,0.7)"
                  stroke={stat.accentColor}
                  strokeWidth="2"
                  style={{ filter: `drop-shadow(0 0 6px ${stat.accentColor})` }}
                />
                <circle
                  cx={hoverPoint.x}
                  cy={hoverPoint.y}
                  r="2.5"
                  fill={stat.accentColor}
                />

                {/* Tooltip box — glassmorphism floating label */}
                <g>
                  {/* Tooltip background */}
                  <rect
                    x={tooltipX}
                    y={tooltipY - 6}
                    width="62"
                    height="24"
                    rx="5"
                    ry="5"
                    fill="rgba(15,15,20,0.92)"
                    stroke={stat.accentColor}
                    strokeWidth="0.8"
                    strokeOpacity="0.5"
                  />
                  {/* Day label (X axis) */}
                  <text
                    x={tooltipX + 6}
                    y={tooltipY + 4}
                    fill="rgba(255,255,255,0.45)"
                    fontSize="7"
                    fontFamily="system-ui, sans-serif"
                  >
                    {dayLabel}
                  </text>
                  {/* Value (Y axis) */}
                  <text
                    x={tooltipX + 6}
                    y={tooltipY + 13}
                    fill={stat.accentColor}
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="system-ui, sans-serif"
                  >
                    {hoverValue.toLocaleString()}
                  </text>
                </g>
              </g>
            );
          })()}

          {/* Invisible full-area mouse capture rect (must be LAST for event capture) */}
          <rect
            x="0" y="-10" width="200" height="55"
            fill="transparent"
            style={{ cursor: 'crosshair' }}
          />
        </svg>
      </div>
    </motion.div>
  );
};

export function DashboardHeader({
  totalViews,
  totalLikes,
  totalSaves,
  publishedCount,
  draftCount,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: DashboardHeaderProps) {
  const [isFocused, setIsFocused] = useState(false);
  
  // Hover state for sparkline tooltip
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number>(0);

  const statCards = [
    { key: "views", label: "总浏览", value: totalViews, icon: Eye, accentColor: "#a3e635" },
    { key: "published", label: "已发布", value: publishedCount, icon: BookOpen, accentColor: "#34d399" },
    { key: "drafts", label: "草稿", value: draftCount, icon: FileEdit, accentColor: "#38bdf8" },
    { key: "saves", label: "总收藏", value: totalSaves, icon: Bookmark, accentColor: "#a78bfa" },
    { key: "likes", label: "总点赞", value: totalLikes, icon: Heart, accentColor: "#fb7185" },
  ];

  return (
    <div className="w-full flex flex-col gap-4 px-0 py-0">
      {/* Row 1: Stats */}
      <div className="flex flex-row gap-4">
        {statCards.map((stat) => (
          <StatCard 
            key={stat.key} 
            stat={stat} 
            cardKey={stat.key} 
            currentValue={stat.value}
            hoveredCard={hoveredCard}
            setHoveredCard={setHoveredCard}
            hoverIndex={hoverIndex}
            setHoverIndex={setHoverIndex}
          />
        ))}
      </div>

      {/* Row 2: Search */}
      <div className="w-full relative mt-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 z-10" color="rgba(255,255,255,0.4)" />
        
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSearchSubmit(searchQuery);
            }
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="搜索项目、草稿或已发布专题..."
          className="w-full h-12 pl-12 pr-32 rounded-2xl text-sm text-[#ffffff] placeholder-white/25 outline-none border backdrop-blur-md transition-all duration-200"
          style={{
            background: "rgba(255,255,255,0.05)",
            borderColor: isFocused ? "rgba(163,230,53,0.45)" : "rgba(255,255,255,0.07)",
            boxShadow: isFocused ? "0 0 0 3px rgba(163,230,53,0.12)" : "none",
          }}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center z-10">
          {searchQuery && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs mr-2"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              按 Enter 搜索
            </motion.span>
          )}
          <div
            className="px-3 py-1 rounded-lg text-xs text-white/60 backdrop-blur-sm"
            style={{ 
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)"
            }}
          >
            全部 ▾
          </div>
        </div>
      </div>
    </div>
  );
}
