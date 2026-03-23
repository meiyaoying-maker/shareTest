import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, UserMinus, Search, MoreHorizontal } from "lucide-react";
import { UserData } from "../../../types/user";
import { useHapticFeedback } from "../../../hooks/useHapticFeedback";
import { FeedbackState } from "../../ui/FeedbackState";
import { copy } from "../../../lib/copy";

interface FollowersManagerProps {
  followers: UserData["followers"];
  onRemove: (id: string) => void;
}

export const FollowersManager: React.FC<FollowersManagerProps> = ({ 
  followers,
  onRemove 
}) => {
  const { trigger } = useHapticFeedback();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFollowers = (followers || []).filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Users size={20} className="text-[#d1f366]" />
          关注者
          <span className="ml-2 px-2 py-0.5 bg-slate-100 dark:bg-white/5 rounded-full text-xs text-slate-500">
            {followers?.length || 0}
          </span>
        </h2>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder={copy.profile.followers.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-[#d1f366] transition-all"
          />
        </div>
      </div>

      {/* Followers List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredFollowers.map((follower) => (
            <motion.div
              key={follower.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group flex items-center gap-4 p-4 bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-3xl hover:border-[#d1f366]/30 transition-all"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-transparent group-hover:border-[#d1f366] transition-all">
                <img 
                  src={follower.avatar} 
                  alt={follower.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 dark:text-white truncate">
                  {follower.name}
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {follower.role || "创作者"}
                </p>
              </div>

              <button 
                onClick={() => {
                  trigger('medium');
                  onRemove(follower.id);
                }}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                title={copy.profile.followers.remove}
              >
                <UserMinus size={18} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredFollowers.length === 0 && (
        <FeedbackState variant="empty" title={copy.profile.followers.emptyTitle} />
      )}
    </div>
  );
};
