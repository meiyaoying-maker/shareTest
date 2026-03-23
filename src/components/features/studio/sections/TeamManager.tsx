// Path: src/components/features/studio/sections/TeamManager.tsx
"use client";

import React, { useState } from "react";
import { ProjectCastMember } from "../../../../types/project";
import { Trash2, Plus, User, GripVertical, Link as LinkIcon, Upload } from "lucide-react";
import { SortableList, DragHandle } from "../components/SortableList";

interface TeamManagerProps {
  data: ProjectCastMember[];
  onChange: (data: ProjectCastMember[]) => void;
  onFocus?: (field: string) => void;
}

const MemberItem = ({ member, onUpdate, onRemove, onFocus }: { member: ProjectCastMember, onUpdate: any, onRemove: any, onFocus?: (field: string) => void }) => {
    const [uploadMode, setUploadMode] = useState<'url' | 'file'>('url');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);
            onUpdate(member.id, "avatar", url);
        }
    };

    return (
        <div className="group bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-xl p-4 flex gap-4 items-center shadow-sm hover:shadow-md transition-all select-none">
            <DragHandle className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-grab active:cursor-grabbing">
                <GripVertical size={20} />
            </DragHandle>

            {/* Avatar */}
            <div 
                className="relative w-14 h-14 rounded-full overflow-hidden border border-slate-200 dark:border-white/10 shrink-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center group/avatar"
                onClick={() => onFocus?.(`cast-${member.id}`)}
            >
               {member.avatar ? (
                 <img src={member.avatar} alt="" className="w-full h-full object-cover" />
               ) : (
                 <User size={24} className="text-slate-400" />
               )}
               {/* Overlay for quick upload */}
               <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
                    <Upload size={16} className="text-white" />
               </div>
            </div>

            {/* Fields */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                 <label className="text-[10px] uppercase text-slate-500 font-bold">姓名</label>
                 <input
                    type="text"
                    value={member.name}
                    onChange={(e) => onUpdate(member.id, "name", e.target.value)}
                    onFocus={() => onFocus?.(`cast-${member.id}`)}
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#d1f366]"
                    placeholder="演员姓名"
                 />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] uppercase text-slate-500 font-bold">角色</label>
                 <input
                    type="text"
                    value={member.role}
                    onChange={(e) => onUpdate(member.id, "role", e.target.value)}
                    onFocus={() => onFocus?.(`cast-${member.id}`)}
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded px-3 py-1.5 text-sm text-slate-600 dark:text-slate-300 focus:outline-none focus:border-[#d1f366]"
                    placeholder="角色名称"
                 />
              </div>
            </div>

            <button onClick={() => onRemove(member.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors ml-2">
              <Trash2 size={16} />
            </button>
        </div>
    );
};

export const TeamManager: React.FC<TeamManagerProps> = ({ data, onChange, onFocus }) => {
  const addMember = () => {
    const newMember: ProjectCastMember = {
      id: Math.random().toString(36).substr(2, 9),
      name: "新成员",
      role: "角色名称",
      avatar: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=150&q=80",
    };
    onChange([...data, newMember]);
  };

  const updateMember = (id: string, field: keyof ProjectCastMember, value: string) => {
    onChange(data.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const removeMember = (id: string) => {
    onChange(data.filter(m => m.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-white/10">
        <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">演员与主创</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">项目中的关键参与成员。</p>
        </div>
        <button 
            onClick={addMember} 
            className="flex items-center gap-2 px-3 py-1.5 bg-[#d1f366] hover:bg-[#bce055] text-slate-900 text-xs font-bold rounded-lg transition-colors shadow-sm"
        >
          <Plus size={14} /> 添加成员
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {data.length > 0 ? (
            <SortableList 
                items={data}
                onReorder={onChange}
                renderItem={(member: ProjectCastMember) => (
                    <MemberItem 
                        member={member} 
                        onUpdate={updateMember} 
                        onRemove={removeMember} 
                        onFocus={onFocus}
                    />
                )}
            />
        ) : (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20">
                <span className="text-slate-500 dark:text-slate-400 text-sm">暂无成员。</span>
            </div>
        )}
      </div>
    </div>
  );
};
