// Path: src/components/features/details/types.ts
import { FileText, Image as ImageIcon, Box, Video, FileSpreadsheet, Link, Music } from "lucide-react";

export type AssetType = 'doc' | 'image' | 'model' | 'video' | 'ppt' | 'csv' | 'url' | 'audio' | 'pdf';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  previewUrl: string;
  size?: string;
}

export const getAssetConfig = (type: AssetType) => {
  switch (type) {
    case 'doc': return { icon: FileText, label: '文档', color: 'text-blue-400', bg: 'bg-blue-400/20', border: 'border-blue-400/30' };
    case 'image': return { icon: ImageIcon, label: '图片', color: 'text-purple-400', bg: 'bg-purple-400/20', border: 'border-purple-400/30' };
    case 'model': return { icon: Box, label: '3D 模型', color: 'text-orange-400', bg: 'bg-orange-400/20', border: 'border-orange-400/30' };
    case 'video': return { icon: Video, label: '视频', color: 'text-red-400', bg: 'bg-red-400/20', border: 'border-red-400/30' };
    case 'ppt': return { icon: FileText, label: '演示文稿', color: 'text-amber-500', bg: 'bg-amber-500/20', border: 'border-amber-500/30' };
    case 'csv': return { icon: FileSpreadsheet, label: '表格', color: 'text-emerald-400', bg: 'bg-emerald-400/20', border: 'border-emerald-400/30' };
    case 'url': return { icon: Link, label: '链接', color: 'text-cyan-400', bg: 'bg-cyan-400/20', border: 'border-cyan-400/30' };
    case 'audio': return { icon: Music, label: '音频', color: 'text-pink-400', bg: 'bg-pink-400/20', border: 'border-pink-400/30' };
    default: return { icon: FileText, label: '文件', color: 'text-slate-400', bg: 'bg-slate-400/20', border: 'border-slate-400/30' };
  }
};
