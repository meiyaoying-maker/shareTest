import React, { useState, useEffect, useCallback } from "react";
import { UserData } from "../../../types/user";
import { User, Mail, FileText, Save, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";

interface AccountSettingsProps {
  user: UserData;
  onSave: (data: Partial<UserData>) => any;
}

export const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onSave }) => {
  const { trigger } = useHapticFeedback();
  const [formData, setFormData] = useState({
    name: user.name,
    bio: user.bio || "",
    email: user.email,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<number>(Date.now());

  // Debounced save
  useEffect(() => {
    const isChanged = 
      formData.name !== user.name || 
      formData.bio !== (user.bio || "") || 
      formData.email !== user.email;

    if (!isChanged) return;

    const timer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await onSave(formData);
        setLastSaved(Date.now());
        trigger('success');
      } finally {
        setIsSaving(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData, user, onSave, trigger]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    trigger('light');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <User size={20} className="text-[#d1f366]" />
            账号信息
          </h2>
          
          <AnimatePresence mode="wait">
            {isSaving ? (
              <motion.div 
                key="saving"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2 text-xs font-bold text-[#d1f366]"
              >
                <Loader2 size={14} className="animate-spin" />
                保存中...
              </motion.div>
            ) : (
              <motion.div 
                key="saved"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2 text-xs font-bold text-emerald-500"
              >
                <Check size={14} />
                已保存
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
              显示名称
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User size={16} className="text-slate-400" />
              </div>
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-2xl pl-11 pr-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-[#d1f366] transition-all"
                placeholder="请输入你的名称"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
              邮箱地址
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail size={16} className="text-slate-400" />
              </div>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-2xl pl-11 pr-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-[#d1f366] transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
              个人简介
            </label>
            <div className="relative">
              <div className="absolute top-3 left-4 pointer-events-none">
                <FileText size={16} className="text-slate-400" />
              </div>
              <textarea 
                value={formData.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                rows={4}
                className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-2xl pl-11 pr-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:border-[#d1f366] transition-all resize-none"
                placeholder="介绍一下你自己..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
