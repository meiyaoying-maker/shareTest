"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Bookmark, Heart, Share2, ChevronRight } from 'lucide-react';
import {
  addComment,
  getProjectDetail,
  listProjects,
  toggleProjectLike,
  toggleProjectSave
} from '../../lib/mock-domain';
import { ProjectData } from '../../types/project';

import { DetailsHero } from '../../components/features/details/DetailsHero';
import { VideoReel } from '../../components/features/details/VideoReel';
import { AssetGallery } from '../../components/features/details/AssetGallery';
import { InfoSection } from '../../components/features/details/InfoSection';
import { TeamCast } from '../../components/features/details/TeamCast';
import { FeedbackState } from '../../components/ui/FeedbackState';
import { copy } from '../../lib/copy';

interface TopicPageProps {
  id: string;
  onNavigate: (view: string, params?: Record<string, string>) => void;
  onBack: () => void;
}

type CommentItem = {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
};

const MOCK_COMMENTS: CommentItem[] = [
  {
    id: 'c1',
    author: 'Li Wei',
    avatar: 'LW',
    text: 'Really insightful project — the architecture section especially helped me understand the system design.',
    timestamp: '2 hours ago',
  },
  {
    id: 'c2',
    author: 'Zhang Fang',
    avatar: 'ZF',
    text: 'Can we schedule a knowledge sharing session based on this? The implementation details are very well documented.',
    timestamp: '5 hours ago',
  },
];

export default function TopicPage({ id, onNavigate, onBack }: TopicPageProps) {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [showToast, setShowToast] = useState(false);

  const [relatedProjects, setRelatedProjects] = useState<ProjectData[]>([]);

  const syncCountersFromProject = (next: ProjectData) => {
    setProject(next);
    setLiked(next.interaction.likedByCurrentUser);
    setSaved(next.interaction.savedByCurrentUser);
    setLikeCount(next.analytics.likes);
    setSaveCount(next.analytics.saves);
  };

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      getProjectDetail(id),
      listProjects()
    ]).then(([found, all]) => {
      if (!isMounted) return;
      if (found) {
        syncCountersFromProject(found);
        setComments(MOCK_COMMENTS);
      }
      
      const publishedRelated = all.filter(p => p.id !== id && p.status === 'PUBLISHED');
      const related = (publishedRelated.length > 0 ? publishedRelated : all.filter(p => p.id !== id)).slice(0, 3);
      setRelatedProjects(related);
      
      setIsLoading(false);
    }).catch(err => {
      console.error(err);
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#09090b]">
        <FeedbackState
          variant="loading"
          title={copy.feedback.loadingTitle}
          description={copy.app.loading.topic}
          className="h-screen"
        />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#09090b]">
        <FeedbackState
          variant="error"
          title={copy.topic.notFoundTitle}
          actionLabel={copy.topic.notFoundAction}
          onAction={onBack}
          className="h-screen"
        />
      </div>
    );
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleToggleSave = async () => {
    if (!project) return;
    const updated = await toggleProjectSave(project.id);
    syncCountersFromProject(updated);
  };

  const handleToggleLike = async () => {
    if (!project) return;
    const updated = await toggleProjectLike(project.id);
    syncCountersFromProject(updated);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white overflow-x-hidden">
      {/* TOP NAV BAR */}
      <div 
        className="sticky top-0 z-50 flex items-center justify-between px-6 h-14 border-b border-white/5"
        style={{ 
          background: 'rgba(9, 9, 11, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)'
        }}
      >
        {/* Left */}
        <motion.button 
          onClick={onBack}
          whileHover={{ x: -2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回</span>
        </motion.button>

        {/* Center */}
        <div className="flex-1 px-4 flex justify-center">
          <h1 className="text-sm font-medium text-white truncate max-w-[400px]">
            {project.hero.title}
          </h1>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => void handleToggleSave()}
            className="flex items-center gap-1.5 text-sm transition-colors"
            style={{ color: saved ? '#a78bfa' : 'rgba(255,255,255,0.5)' }}
          >
            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            <span>{saveCount}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => void handleToggleLike()}
            className="flex items-center gap-1.5 text-sm transition-colors"
            style={{ color: liked ? '#fb7185' : 'rgba(255,255,255,0.5)' }}
          >
            <motion.div
              animate={liked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
            </motion.div>
            <span>{likeCount}</span>
          </motion.button>

          <div className="relative">
            <button
              onClick={handleShare}
              className="text-white/50 hover:text-white transition-colors p-1"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showToast && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-white text-black text-xs font-medium rounded shadow-lg whitespace-nowrap"
                >
                  {copy.topic.linkCopied}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ZONE A: HERO SECTION */}
      <DetailsHero 
        title={project.hero.title}
        subtitle={project.hero.subtitle}
        description={project.hero.description}
        backgroundImage={project.hero.backgroundImage}
        posterImage={project.hero.posterImage}
        releaseDate={project.hero.releaseDate}
        authorName={project.hero.authorName}
        authorAvatar={project.hero.authorAvatar}
        watchNowUrl={project.hero.watchNowUrl}
        listenPodcastUrl={project.hero.listenPodcastUrl}
        listenPodcastTitle={project.hero.listenPodcastTitle}
        listenPodcastDescription={project.hero.listenPodcastDescription}
      />

      {/* ZONE B: CONTENT BODY */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN — 65% */}
          <div className="flex-1 min-w-0 space-y-8">
            {project.videos && project.videos.length > 0 && (
              <VideoReel videos={project.videos} />
            )}
            
            {project.assets && project.assets.length > 0 && (
              <AssetGallery assets={project.assets} />
            )}
          </div>

          {/* RIGHT SIDEBAR — 35% */}
          <div className="w-full lg:w-[360px] shrink-0 space-y-6">
            <InfoSection 
              description={project.info.description}
              tags={project.info.tags}
            />
            
            {project.cast && project.cast.length > 0 && (
              <TeamCast cast={project.cast} />
            )}

            {/* Related Topics */}
            <div className="rounded-2xl border border-white/10 p-4"
                 style={{ background: 'rgba(255,255,255,0.03)' }}>
              <h3 className="text-sm font-semibold text-white/80 mb-4">
                Related Topics
              </h3>
              <div className="space-y-3">
                {relatedProjects.map(rp => (
                  <motion.div
                    key={rp.id}
                    className="flex flex-col gap-3 p-3 rounded-xl cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.02)' }}
                    whileHover={{ x: 4, background: 'rgba(255,255,255,0.06)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    onClick={() => onNavigate('topic', { id: rp.id })}
                  >
                    <div className="flex items-center gap-3">
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-white/10">
                        {rp.hero.posterImage && (
                          <img src={rp.hero.posterImage} alt={rp.hero.title}
                               className="w-full h-full object-cover" />
                        )}
                      </div>
                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-white truncate">{rp.hero.title}</p>
                        <p className="text-xs text-white/40 truncate mt-0.5">{rp.hero.subtitle}</p>
                      </div>
                      <ChevronRight className="w-3 h-3 text-white/30 shrink-0" />
                    </div>
                    {/* 底部按钮区 */}
                    <div className="flex justify-end mt-1 pt-2 border-t border-white/10">
                      <button
                        onClick={(e) => { e.stopPropagation(); onNavigate?.('topic-preview', { id: rp.id }); }}
                        style={{ background: 'rgba(163,230,53,0.15)', border: '1px solid #a3e635', color: '#a3e635', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer' }}
                      >
                        👁 预览页面
                      </button>
                    </div>
                  </motion.div>
                ))}
                {relatedProjects.length === 0 && (
                  <p className="text-xs text-white/30 text-center py-2">
                    {copy.topic.noRelatedTopics}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ZONE C: COMMENTS SECTION */}
      <div className="max-w-7xl mx-auto px-6 py-8 border-t border-white/10">
        <h2 className="text-base font-semibold text-white mb-6">
          {copy.topic.discussionTitle} ({comments.length})
        </h2>

        {/* Comment Input */}
        <div className="flex gap-3 mb-8">
          {/* Avatar placeholder */}
          <div className="w-8 h-8 rounded-full bg-lime-400/20 border border-lime-400/30
                          flex items-center justify-center shrink-0 mt-0.5">
            <span className="text-xs font-semibold text-lime-400">{copy.topic.me}</span>
          </div>
          {/* Input area */}
          <div className="flex-1 relative">
            <textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder={copy.topic.inputPlaceholder}
              rows={1}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white
                         placeholder-white/25 outline-none resize-none
                         border border-white/10 transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.04)' }}
              onFocus={e => {
                e.target.style.borderColor = 'rgba(163,230,53,0.4)';
                e.target.style.boxShadow = '0 0 0 3px rgba(163,230,53,0.08)';
                e.target.rows = 3;
              }}
              onBlur={e => {
                e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                e.target.style.boxShadow = 'none';
                if (!commentText) e.target.rows = 1;
              }}
            />
            {/* Submit button */}
            <AnimatePresence>
              {commentText.trim().length > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-lg
                             text-xs font-medium text-black"
                  style={{ background: '#a3e635' }}
                  onClick={async () => {
                    if (!commentText.trim()) return;
                    if (!project) return;
                    const updated = await addComment(project.id, commentText.trim());
                    syncCountersFromProject(updated);
                    const newComment: CommentItem = {
                      id: `c${Date.now()}`,
                      author: copy.topic.me,
                      avatar: copy.topic.me,
                      text: commentText.trim(),
                      timestamp: copy.topic.justNow,
                    };
                    setComments(prev => [newComment, ...prev]);
                    setCommentText('');
                  }}
                >
                  {copy.topic.post}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-6">
          {comments.map(comment => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/5
                              flex items-center justify-center shrink-0">
                <span className="text-xs font-medium text-white/70">{comment.avatar}</span>
              </div>
              <div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-medium text-white/90">{comment.author}</span>
                  <span className="text-xs text-white/40">{comment.timestamp}</span>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">
                  {comment.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
