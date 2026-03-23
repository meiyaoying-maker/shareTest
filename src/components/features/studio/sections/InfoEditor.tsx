
// Path: src/components/features/studio/sections/InfoEditor.tsx
"use client";

import React, { useState, useRef } from "react";
import { ProjectInfo } from "../../../../types/project";
import { theme } from "../../../../lib/theme";
import { 
  X, Plus, Bold, Italic, List, Hash, Type, Quote, 
  Eye, PenLine, Tag, Table as TableIcon, CheckSquare, 
  Terminal, LayoutTemplate, Columns, FileText, GripHorizontal
} from "lucide-react";

interface InfoEditorProps {
  data: ProjectInfo;
  onChange: (data: ProjectInfo) => void;
  onFocus?: (field: string) => void;
}

export const InfoEditor: React.FC<InfoEditorProps> = ({ data, onChange, onFocus }) => {
    const [newTag, setNewTag] = useState("");
    const [viewMode, setViewMode] = useState<'notes' | 'tags'>('notes');
    const [showLimitWarning, setShowLimitWarning] = useState(false);
    const [editorHeight, setEditorHeight] = useState<number | 'auto'>('auto');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleDragStart = (e: React.MouseEvent) => {
        e.preventDefault();
        const startY = e.clientY;
        const startHeight = containerRef.current?.clientHeight || 0;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const newHeight = Math.max(200, startHeight + (moveEvent.clientY - startY));
            setEditorHeight(newHeight);
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

  // Markdown Template Helpers
  const Templates = {
    table: `
| Character | Actor | Status |
| :--- | :--- | :--- |
| Paul Atreides | Timothée Chalamet | Active |
| Chani | Zendaya | Active |
`,
    task: `
- [ ] Draft Script
- [x] Secure Funding
- [ ] Casting Call
`,
    code: `
\`\`\`javascript
console.log("Hello World");
\`\`\`
`,
    callout: `
> **Note:** This is a blockquote style callout.
> Use it for emphasis or important notes.
`
  };

  const insertMarkdown = (syntax: string, wrap: boolean = false, isBlock: boolean = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = data.description;
    const selection = text.substring(start, end);

    let newText = "";
    let newCursorPos = 0;

    if (wrap) {
        newText = text.substring(0, start) + syntax + selection + syntax + text.substring(end);
        newCursorPos = end + (syntax.length * 2); 
    } else {
        const prefix = (start > 0 && !text.substring(0, start).endsWith('\n')) ? '\n' : '';
        const suffix = isBlock ? '\n' : ' ';
        newText = text.substring(0, start) + prefix + syntax + suffix + selection + text.substring(end);
        newCursorPos = start + prefix.length + syntax.length + suffix.length;
    }
    
    if (newText.length > 25000) {
        newText = newText.substring(0, 25000);
    }
    onChange({ ...data, description: newText });
    
    setTimeout(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = newCursorPos;
    }, 0);
  };

  const insertTemplate = (templateName: keyof typeof Templates) => {
      insertMarkdown(Templates[templateName], false, true);
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTag.trim()) {
      onChange({ ...data, tags: [...data.tags, newTag.trim()] });
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange({ ...data, tags: data.tags.filter(t => t !== tagToRemove) });
  };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        let newText = e.target.value;
        if (newText.length > 25000) {
            newText = newText.substring(0, 25000);
            setShowLimitWarning(true);
            setTimeout(() => setShowLimitWarning(false), 3000);
        }
        onChange({ ...data, description: newText });
    };

    return (
    <div className="flex-1 flex flex-col w-full min-h-0">
      
      {/* --- HEADER & TOOLBAR --- */}
      <div className="flex flex-col gap-4 shrink-0 mb-6">
        <div className="flex items-center justify-between">
           <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <LayoutTemplate size={14} /> 内容编辑器
           </label>
           
           {/* View Toggle */}
           <div className="flex p-1 bg-white/5 border border-white/10 rounded-lg">
              <button 
                onClick={() => {
                  setViewMode('notes');
                  onFocus?.("info-description");
                }} 
                className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${viewMode === 'notes' ? 'bg-[#d1f366] text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                <FileText size={12} /> 图文
              </button>
              <button 
                onClick={() => {
                  setViewMode('tags');
                  onFocus?.("info-tags");
                }} 
                className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${viewMode === 'tags' ? 'bg-[#d1f366] text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                <Tag size={12} /> 标签
              </button>
           </div>
        </div>

        {/* Formatting Toolbar - Only in Notes Mode */}
        {viewMode === 'notes' && (
            <div className="flex flex-wrap items-center gap-1 p-2 border border-white/10 bg-[#121214] rounded-xl shadow-lg">
                {/* Basic Format */}
                <ToolbarButton icon={Bold} label="Bold (Cmd+B)" onClick={() => insertMarkdown('**', true)} />
                <ToolbarButton icon={Italic} label="Italic (Cmd+I)" onClick={() => insertMarkdown('*', true)} />
                <div className="w-px h-4 bg-white/10 mx-1" />
                
                {/* Blocks */}
                <ToolbarButton icon={Hash} label="Heading 1" onClick={() => insertMarkdown('#')} />
                <ToolbarButton icon={Hash} label="Heading 2" onClick={() => insertMarkdown('##')} />
                <ToolbarButton icon={Quote} label="Callout / Quote" onClick={() => insertTemplate('callout')} />
                <div className="w-px h-4 bg-white/10 mx-1" />
                
                {/* Advanced Blocks */}
                <ToolbarButton icon={List} label="Bullet List" onClick={() => insertMarkdown('-')} />
                <ToolbarButton icon={CheckSquare} label="Task List" onClick={() => insertTemplate('task')} />
                <ToolbarButton icon={TableIcon} label="Insert Table" onClick={() => insertTemplate('table')} />
                <ToolbarButton icon={Terminal} label="Code Block" onClick={() => insertTemplate('code')} />
            </div>
        )}
      </div>

      {/* --- EDITOR AREA --- */}
      <div 
        ref={containerRef}
        className={`border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-2xl ${theme.bg.primary} flex flex-col min-h-0 relative transition-[height] duration-0`}
        style={{ 
          height: editorHeight === 'auto' ? 'auto' : `${editorHeight}px`,
          flex: editorHeight === 'auto' ? '1 1 0%' : 'none'
        }}
      >
            
            {/* Notes Pane */}
            {viewMode === 'notes' && (
                <div className="h-full flex flex-col w-full">
                    <textarea
                        ref={textareaRef}
                        value={data.description}
                        onChange={handleTextChange}
                        onFocus={() => onFocus?.("info-description")}
                        onBlur={() => onFocus?.("")}
                        className={`w-full flex-1 ${theme.bg.primary} p-6 text-slate-900 dark:text-slate-200 focus:outline-none resize-none font-mono text-sm leading-relaxed selection:bg-emerald-600/30 dark:selection:bg-[#d1f366]/30 selection:text-emerald-600 dark:selection:text-[#d1f366] custom-scrollbar ${data.description.length >= 25000 ? 'border-red-500/50' : ''}`}
                        placeholder="# 从这里开始编写内容...&#10;&#10;可使用上方工具栏快速插入格式。"
                        spellCheck={false}
                        maxLength={25000}
                    />
                    <div className="px-4 py-2 bg-slate-100 dark:bg-[#121214] border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-[10px] text-slate-500 font-mono shrink-0 relative">
                        <span>已启用 Markdown</span>
                        <div className="flex items-center gap-2 pr-6">
                            {showLimitWarning && (
                                <span className="text-red-500 animate-pulse">已达到最大上限！</span>
                            )}
                            <span className={data.description.length >= 25000 ? 'text-red-500' : ''}>
                                {data.description.length} / 25000 chars
                            </span>
                        </div>
                    </div>
                    
                    {/* Drag Handle */}
                    <div 
                      onMouseDown={handleDragStart}
                      onDoubleClick={() => setEditorHeight('auto')}
                      className="absolute bottom-0 right-0 w-6 h-6 flex items-center justify-center cursor-ns-resize text-slate-500 hover:text-[#d1f366] transition-colors z-10 bg-gradient-to-tl from-[#121214] via-[#121214]/80 to-transparent rounded-tl-lg"
                      title="Drag to resize (Double-click to reset)"
                    >
                      <GripHorizontal size={12} className="rotate-45 translate-x-[2px] translate-y-[2px] opacity-70" />
                    </div>
                </div>
            )}

            {/* Tags Pane */}
            {viewMode === 'tags' && (
              <div className="h-full flex flex-col w-full p-6">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <Tag size={14} /> 元数据标签
                </label>
                
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-2 items-center flex-wrap">
                    {data.tags.map((tag, idx) => (
                        <span key={idx} className="group flex items-center gap-1.5 px-3 py-1 bg-[#d1f366]/10 border border-[#d1f366]/20 rounded-full text-xs font-bold text-[#d1f366] hover:bg-[#d1f366] hover:text-black transition-all cursor-default">
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-red-600 group-hover:text-black/50 ml-1 transition-colors">
                            <X size={12} />
                        </button>
                        </span>
                    ))}

                    <form onSubmit={handleAddTag} className="flex-1 min-w-[150px] flex gap-2">
                        <input
                            type="text"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            onFocus={() => onFocus?.("info-tags")}
                            className="flex-1 bg-transparent border-b border-transparent focus:border-[#d1f366] px-2 py-1 text-sm text-white focus:outline-none transition-colors placeholder:text-slate-600"
                            placeholder="+ 添加标签..."
                        />
                    </form>
                </div>
              </div>
            )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #09090b; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
      `}</style>
    </div>
  );
};

const ToolbarButton = ({ icon: Icon, label, onClick }: { icon: any, label: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-[#d1f366] transition-colors relative group"
        title={label}
    >
        <Icon size={16} />
    </button>
);
