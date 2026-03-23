// Path: src/components/features/details/InfoSection.tsx
"use client";

import React, { useState } from "react";
import { ChevronDown, Info, Tag, CheckSquare, Square, Terminal, Table as TableIcon, Quote } from "lucide-react";
import { theme } from "../../../lib/theme";
import { copy } from "../../../lib/copy";

interface InfoSectionProps {
  description?: string;
  tags?: string[];
  isPreviewMode?: boolean;
}

// --- 增强型 Markdown 块级渲染引擎 ---

const BlockRenderer = ({ content }: { content: string }) => {
  if (!content) return <p className="text-slate-500 italic">{copy.details.info.noContent}</p>;

  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. 代码块 (Code Blocks) ```language
    if (trimmed.startsWith('```')) {
      const language = trimmed.replace('```', '').trim();
      let codeContent = [];
      i++; // Skip opening fence
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeContent.push(lines[i]);
        i++;
      }
      // Render Code Block
      blocks.push(
        <div key={`code-${i}`} className="rounded-lg overflow-hidden bg-[#1e1e1e] border border-slate-700 shadow-sm group my-2">
          <div className="flex items-center justify-between px-4 py-1.5 bg-[#2d2d2d] border-b border-slate-700">
             <div className="flex items-center gap-2 text-xs text-slate-400">
                <Terminal size={12} />
                <span className="uppercase">{language || '文本'}</span>
             </div>
             <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
             </div>
          </div>
          <div className="p-4 overflow-x-auto">
            <pre className="text-sm font-mono text-slate-300 leading-relaxed">
              <code>{codeContent.join('\n')}</code>
            </pre>
          </div>
        </div>
      );
      i++; 
      continue;
    }

    // 2. 表格 (Tables) | Col | Col |
    if (trimmed.startsWith('|')) {
      const tableRows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableRows.push(lines[i].trim());
        i++;
      }
      
      // Render Table
      if (tableRows.length > 0) {
        const headers = tableRows[0].split('|').filter(c => c).map(c => c.trim());
        const hasSeparator = tableRows.length > 1 && tableRows[1].includes('---');
        const bodyStart = hasSeparator ? 2 : 1;
        const bodyRows = tableRows.slice(bodyStart).map(row => row.split('|').filter(c => c).map(c => c.trim()));

        blocks.push(
          <div key={`table-${i}`} className="overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10 shadow-sm my-4">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 uppercase font-bold text-xs tracking-wider">
                <tr>
                  {headers.map((h, idx) => (
                    <th key={idx} className="px-6 py-3 border-b border-slate-200 dark:border-white/10 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-200 dark:divide-white/5 ${theme.bg.primary}`}>
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-6 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    // 3. 任务列表 (Task Lists) - [ ] or - [x]
    if (trimmed.startsWith('- [ ]') || trimmed.startsWith('- [x]')) {
        const isChecked = trimmed.startsWith('- [x]');
        const text = trimmed.replace(/- \[[ x]\]/, '').trim();
        blocks.push(
            <div key={`task-${i}`} className="flex items-start gap-3 p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group -ml-2">
                <div className={`mt-0.5 ${isChecked ? 'text-lime-600 dark:text-[#d1f366]' : 'text-slate-500'}`}>
                    {isChecked ? <CheckSquare size={18} /> : <Square size={18} />}
                </div>
                <span className={`text-base ${isChecked ? 'text-slate-500 line-through' : 'text-slate-600 dark:text-slate-300'}`}>
                    {parseInline(text)}
                </span>
            </div>
        );
        i++;
        continue;
    }

    // 4. 标题 (Headers)
    if (trimmed.startsWith('# ')) {
      blocks.push(<h1 key={`h1-${i}`} className="text-4xl font-bold text-slate-900 dark:text-white mt-8 mb-4 pb-2 border-b border-slate-200 dark:border-white/10">{parseInline(trimmed.slice(2))}</h1>);
    } else if (trimmed.startsWith('## ')) {
      blocks.push(<h2 key={`h2-${i}`} className="text-2xl font-bold text-slate-900 dark:text-white mt-6 mb-3 flex items-center gap-2"><span className="w-1.5 h-6 bg-lime-600 dark:bg-[#d1f366] rounded-full inline-block"></span>{parseInline(trimmed.slice(3))}</h2>);
    } else if (trimmed.startsWith('### ')) {
      blocks.push(<h3 key={`h3-${i}`} className="text-xl font-semibold text-lime-600 dark:text-[#d1f366] mt-4 mb-2">{parseInline(trimmed.slice(4))}</h3>);
    }

    // 5. 引用块 (Blockquotes/Callouts)
    else if (trimmed.startsWith('> ')) {
       blocks.push(
         <div key={`quote-${i}`} className="flex gap-4 p-4 rounded-xl bg-slate-100 dark:bg-white/5 border-l-4 border-lime-600 dark:border-[#d1f366] my-2">
            <Quote size={24} className="text-lime-600 dark:text-[#d1f366] shrink-0 fill-lime-600/20 dark:fill-[#d1f366]/20" />
            <p className="text-slate-600 dark:text-slate-300 italic text-lg leading-relaxed">{parseInline(trimmed.slice(2))}</p>
         </div>
       );
    }

    // 6. 普通列表 (Lists)
    else if (trimmed.startsWith('- ')) {
        blocks.push(
            <li key={`li-${i}`} className="ml-4 pl-2 border-l-2 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 leading-relaxed list-none hover:border-lime-600 dark:hover:border-[#d1f366] transition-colors">
                <span className="mr-2 text-lime-600 dark:text-[#d1f366]">•</span>
                {parseInline(trimmed.slice(2))}
            </li>
        );
    }

    // 7. 普通段落 (Paragraphs)
    else if (trimmed.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="text-slate-600 dark:text-slate-300 text-base md:text-lg leading-7 min-h-[1.75rem]">
          {parseInline(trimmed)}
        </p>
      );
    }
    // 8. 空行 (Empty Lines) - 显式渲染为占位符
    else {
        blocks.push(<div key={`empty-${i}`} className="h-4 w-full" />);
    }

    i++;
  }

  // 使用 Flex col gap 来控制默认块间距，而不是 margin
  return <div className="flex flex-col gap-2">{blocks}</div>;
};

// 内联解析器 (Bold, Italic, Code, Link)
const parseInline = (text: string): React.ReactNode[] => {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="text-slate-900 dark:text-white font-bold bg-slate-200 dark:bg-white/10 px-1 rounded">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index} className="text-lime-600 dark:text-[#d1f366] not-italic font-medium">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="bg-slate-200 dark:bg-slate-700 text-lime-600 dark:text-[#d1f366] px-1.5 py-0.5 rounded text-sm font-mono border border-slate-300 dark:border-white/10">{part.slice(1, -1)}</code>;
    }
    return part;
  });
};

// Reusable Container with Snake Border Animation
interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
}

const AnimatedCard: React.FC<AnimatedCardProps> = ({ children, className = "" }) => {
  return (
    <div className={`relative group bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-sm ${className}`}>
      {/* Content */}
      <div className="relative z-10 h-full flex flex-col">
        {children}
      </div>

      {/* Animated Border SVG Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 rounded-2xl overflow-visible">
        <rect
          x="1" y="1"
          width="calc(100% - 2px)"
          height="calc(100% - 2px)"
          rx="15" ry="15" // Matches rounded-2xl (approx 16px)
          fill="none"
          stroke="#d1f366"
          strokeWidth="2"
          pathLength="100"
          className="snake-border opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out"
        />
      </svg>
    </div>
  );
};

export const InfoSection: React.FC<InfoSectionProps & { focusedField?: string | null }> = ({
  description = copy.details.info.noDescription,
  tags = [],
  isPreviewMode = false,
  focusedField
}) => {
  const displayDescription = description.length > 25000 ? description.substring(0, 25000) : description;
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongContent = displayDescription.split('\n').length > 10 || displayDescription.length > 600;
  
  const [animatingTagIndex, setAnimatingTagIndex] = useState<number | null>(null);
  const prevTagsRef = React.useRef(tags);

  React.useEffect(() => {
    if (tags.length > prevTagsRef.current.length) {
      // A new tag was added
      setAnimatingTagIndex(tags.length - 1);
      const timer = setTimeout(() => {
        setAnimatingTagIndex(null);
      }, 2000); // Duration of the animation
      prevTagsRef.current = tags;
      return () => clearTimeout(timer);
    }
    prevTagsRef.current = tags;
  }, [tags]);

  return (
    <div className={`w-full ${isPreviewMode ? 'px-2 py-4' : 'px-6 md:px-12 py-8'}`}>
      <div className={`flex flex-col ${isPreviewMode ? 'gap-4' : 'lg:flex-row gap-6 lg:items-stretch'}`}>
        
        {/* LEFT: Synopsis Container */}
        <div className="flex-1" data-preview-id="info-description">
          <AnimatedCard className={`h-full transition-all duration-300 ${focusedField === 'info-description' ? 'ring-2 ring-[#d1f366] shadow-[0_0_30px_rgba(209,243,102,0.15)] bg-slate-100 dark:bg-white/10' : ''}`}>
            <div className="flex items-center gap-2 mb-6 text-lime-600 dark:text-[#d1f366]">
              <Info size={18} />
              <span className="text-sm font-bold uppercase tracking-wider">故事线与说明</span>
            </div>
            
            <div className="flex-1 flex flex-col">
              {/* Text Area with Smooth Expansion */}
              <div 
                className={`relative transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] custom-scrollbar ${isExpanded ? 'overflow-y-auto pr-3' : 'overflow-hidden'}`}
                style={{ 
                  maxHeight: isExpanded ? '600px' : '400px',
                  maskImage: !isExpanded && isLongContent ? 'linear-gradient(to bottom, black 60%, transparent 100%)' : 'none'
                }}
              >
                <BlockRenderer content={displayDescription} />
              </div>
              
              {/* Expand Toggle */}
              {isLongContent && (
                <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="mt-6 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white hover:text-lime-600 dark:hover:text-[#d1f366] transition-colors self-start group/btn px-4 py-2 rounded-full bg-slate-200 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10"
                >
                  <span>{isExpanded ? "收起" : "阅读全文"}</span>
                  <ChevronDown 
                    size={14} 
                    className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : 'group-hover/btn:translate-y-0.5'}`} 
                  />
                </button>
              )}
              
              {description.length > 25000 && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-400 text-xs">
                  <Info size={14} className="shrink-0 mt-0.5" />
                  <span>内容已截断。最大展示上限为 25,000 字符，超出部分不再显示。</span>
                </div>
              )}
            </div>
          </AnimatedCard>
        </div>

        {/* RIGHT: Genres Container */}
        <div className={`w-full ${isPreviewMode ? '' : 'lg:w-80 shrink-0'}`} data-preview-id="info-tags">
          <AnimatedCard className={`h-full transition-all duration-300 ${focusedField === 'info-tags' ? 'ring-2 ring-[#d1f366] shadow-[0_0_30px_rgba(209,243,102,0.15)] bg-slate-100 dark:bg-white/10' : ''}`}>
            <div className="flex items-center gap-2 mb-6 text-slate-500 dark:text-slate-400">
               <Tag size={18} />
               <span className="text-sm font-bold uppercase tracking-wider">元数据</span>
            </div>
            
            <div className="flex flex-wrap gap-2 content-start">
              {tags.map((tag, idx) => {
                const isAnimating = animatingTagIndex === idx;
                return (
                  <span 
                    key={idx} 
                    className={`relative overflow-hidden px-3 py-1.5 rounded-full border transition-all duration-500 cursor-default whitespace-nowrap ${
                      isAnimating 
                        ? 'bg-lime-600/20 dark:bg-[#d1f366]/20 border-lime-600 dark:border-[#d1f366] text-lime-600 dark:text-[#d1f366] shadow-[0_0_20px_rgba(209,243,102,0.6)] scale-105 z-10' 
                        : 'bg-slate-200 dark:bg-white/5 border-slate-300 dark:border-white/10 hover:bg-slate-300 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-white/30'
                    }`}
                  >
                    <span className="relative z-10">{tag}</span>
                    {isAnimating && (
                      <>
                        {/* Glare sweep */}
                        <span className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_ease-in-out] bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-12 z-0" />
                        {/* Outer pulse ring */}
                        <span className="absolute inset-0 rounded-full animate-[pulse-ring_1.5s_ease-out] border border-[#d1f366] z-0" />
                      </>
                    )}
                  </span>
                );
              })}
              <span className="px-3 py-1.5 rounded-full border border-dashed border-slate-300 dark:border-white/20 text-xs text-slate-500 bg-transparent">
                + 添加标签（请在 Studio 编辑）
              </span>
            </div>
          </AnimatedCard>
        </div>

      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(209,243,102,0.5); }

        .snake-border {
          stroke-dasharray: 100;
          stroke-dashoffset: 100; /* Start hidden (drawn back) */
          transition: stroke-dashoffset 0.8s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .group:hover .snake-border {
          stroke-dashoffset: 0; /* Draw full path */
        }
        @keyframes shimmer {
          0% { transform: translateX(-150%) skewX(-15deg); }
          100% { transform: translateX(150%) skewX(-15deg); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
