import React, { useState, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Camera, ShieldCheck } from "lucide-react";
import { UserData } from "../../../types/user";

interface ProfileHeroProps {
  user: UserData;
  onEditAvatar?: () => void;
  onEditBackground?: () => void;
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({ user, onEditAvatar, onEditBackground }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const x = useSpring(useTransform(mouseX, [-0.5, 0.5], ["-1%", "1%"]), springConfig);
  const y = useSpring(useTransform(mouseY, [-0.5, 0.5], ["-1%", "1%"]), springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXRelative = (e.clientX - rect.left) / width - 0.5;
    const mouseYRelative = (e.clientY - rect.top) / height - 0.5;
    mouseX.set(mouseXRelative);
    mouseY.set(mouseYRelative);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <div 
      className="relative w-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Image with Parallax */}
      <div className="relative h-48 md:h-64 w-full overflow-hidden rounded-b-[2rem] md:rounded-b-[3rem] shadow-xl bg-slate-200 dark:bg-slate-800">
        <motion.img 
          style={{ x, y, scale: 1.1 }}
          src={user.background || "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=2000&q=80"} 
          alt="个人主页背景" 
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=2000&q=80";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
        
        <button 
          onClick={onEditBackground}
          className="absolute bottom-4 right-4 p-2 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white transition-all active:scale-90 z-20"
        >
          <Camera size={18} />
        </button>
      </div>

      {/* Profile Info Overlay */}
      <div className="px-6 md:px-12 -mt-12 md:-mt-16 relative z-10 flex flex-col md:flex-row items-end gap-4 md:gap-6">
        {/* Avatar with Snake Border */}
        <div className="relative group">
          <div className="relative w-24 h-24 md:w-32 md:h-32 p-1 rounded-3xl overflow-hidden shadow-2xl bg-white dark:bg-slate-900">
            {/* Snake Border Animation */}
            <div className="absolute inset-0 z-0">
              <motion.div 
                animate={{ 
                  rotate: 360,
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ 
                  rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                  opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
                className="absolute inset-[-100%] bg-gradient-to-r from-[#d1f366] via-transparent to-[#d1f366]"
              />
            </div>
            
            <div className="relative z-10 w-full h-full rounded-2xl overflow-hidden bg-white dark:bg-slate-800">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80";
                }}
              />
            </div>
          </div>
          <button 
            onClick={onEditAvatar}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl text-white"
          >
            <Camera size={24} />
          </button>
        </div>

        {/* Name & Bio */}
        <div className="flex-1 pb-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white drop-shadow-sm">
              {user.name}
            </h1>
            <div className="flex items-center gap-1 px-2 py-0.5 bg-[#d1f366] text-black text-[10px] font-bold uppercase rounded-full shadow-sm">
              <ShieldCheck size={12} />
              <span>{user.level}</span>
            </div>
          </div>
          <p className="mt-1 text-slate-600 dark:text-slate-300 text-sm md:text-base max-w-lg line-clamp-2">
            {user.bio || "暂无个人简介"}
          </p>
        </div>
      </div>
    </div>
  );
};
