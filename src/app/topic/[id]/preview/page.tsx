"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, FastForward, Rewind, Check, Download, FileText, Image as ImageIcon, Video, Music, FileSpreadsheet, Box, MessageSquare, Heart } from 'lucide-react';
import { ACTION_IDS, recordAction } from '../../../../lib/action-map';

const TABS = ['概览', '视频', '播客', '文档', '资产文件'];

interface PreviewPageProps {
  onBack?: () => void;
}

export default function PreviewPage({ onBack }: PreviewPageProps) {
  const [activeTab, setActiveTab] = useState('概览');
  const [isSticky, setIsSticky] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);

  const handleBack = () => {
    recordAction(ACTION_IDS.PREVIEW_NAV_BACK);
    if (onBack) {
      onBack();
      return;
    }
    window.history.back();
  };

  const handleToggleFavorite = () => {
    recordAction(ACTION_IDS.PREVIEW_NAV_FAVORITE);
    setIsFavorited((prev) => !prev);
  };

  const handleShare = async () => {
    recordAction(ACTION_IDS.PREVIEW_NAV_SHARE);
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // noop
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setIsSticky(window.scrollY > window.innerHeight - 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', color: 'white', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* ① HERO 全屏区 100vh */}
      <section style={{ height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <img
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80"
          alt="Hero background"
          style={{
            position: 'absolute', inset: 0, width: '100%',
            height: '120%', objectFit: 'cover',
            transform: `translateY(${scrollY * 0.3}px)`
          }}
        />
        {/* 渐变遮罩 */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, #000 0%, rgba(0,0,0,0.6) 40%, transparent 100%)'
        }} />
        {/* 顶部导航 */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          padding: '20px 40px', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center',
          backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.2)',
          zIndex: 10
        }}>
          <button
            onClick={handleBack}
            data-action-id={ACTION_IDS.PREVIEW_NAV_BACK}
            style={{ color: 'white', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px' }}
          >
            ← 返回
          </button>
          <span style={{ color: 'white', fontWeight: 600 }}>数字化转型知识专题</span>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handleToggleFavorite}
              data-action-id={ACTION_IDS.PREVIEW_NAV_FAVORITE}
              style={{ color: 'white', background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' }}
            >
              {isFavorited ? '♥ 已收藏' : '♡ 收藏'}
            </button>
            <button
              onClick={handleShare}
              data-action-id={ACTION_IDS.PREVIEW_NAV_SHARE}
              style={{ color: 'white', background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' }}
            >
              ↗ 分享
            </button>
          </div>
        </div>
        {/* 左下角内容 */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ position: 'absolute', bottom: '120px', left: '60px', maxWidth: '600px', zIndex: 10 }}
        >
          <span style={{ background: 'rgba(255,255,255,0.15)', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', letterSpacing: '2px' }}>2024年3月</span>
          <h1 style={{ fontSize: '64px', fontWeight: 900, margin: '16px 0 8px', lineHeight: 1.1 }}>沙丘：第二部</h1>
          <p style={{ color: '#a3e635', fontSize: '24px', fontWeight: 600, marginBottom: '16px' }}>史诗再启</p>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', lineHeight: 1.6, marginBottom: '24px' }}>
            Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <img src="https://i.pravatar.cc/40?img=11" alt="Director" style={{ borderRadius: '50%', width: 40, height: 40 }} />
            <div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px' }}>导演</div>
              <div style={{ fontWeight: 600 }}>丹尼斯·维伦纽瓦</div>
            </div>
          </div>
        </motion.div>
        {/* 底部操作栏 */}
        <div style={{ position: 'absolute', bottom: '40px', left: '60px', display: 'flex', gap: '12px', zIndex: 10 }}>
          <button
            onClick={() => {
              recordAction(ACTION_IDS.PREVIEW_CTA_VIDEO);
              setActiveTab('视频');
            }}
            data-action-id={ACTION_IDS.PREVIEW_CTA_VIDEO}
            style={{ background: '#a3e635', color: '#000', border: 'none', borderRadius: '12px', padding: '14px 28px', fontWeight: 700, fontSize: '15px', cursor: 'pointer' }}
          >
            ▶ 立即观看
          </button>
          <button
            onClick={() => {
              recordAction(ACTION_IDS.PREVIEW_CTA_PODCAST);
              setActiveTab('播客');
            }}
            data-action-id={ACTION_IDS.PREVIEW_CTA_PODCAST}
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 28px', fontWeight: 600, fontSize: '15px', cursor: 'pointer', backdropFilter: 'blur(8px)' }}
          >
            🎙 收听播客
          </button>
          <button
            onClick={() => {
              recordAction(ACTION_IDS.PREVIEW_CTA_DOCUMENT);
              setActiveTab('文档');
            }}
            data-action-id={ACTION_IDS.PREVIEW_CTA_DOCUMENT}
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 28px', fontWeight: 600, fontSize: '15px', cursor: 'pointer', backdropFilter: 'blur(8px)' }}
          >
            📄 查看文档
          </button>
        </div>
      </section>

      {/* ② STICKY TAB 导航 */}
      <div style={{
        position: isSticky ? 'fixed' : 'relative',
        top: isSticky ? 0 : 'auto',
        left: 0, right: 0,
        zIndex: 100,
        backdropFilter: 'blur(16px)',
        background: 'rgba(10,10,10,0.9)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        justifyContent: 'center',
        gap: '8px',
        padding: '0 40px',
      }}>
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              position: 'relative', background: 'transparent', border: 'none',
              color: activeTab === tab ? '#a3e635' : 'rgba(255,255,255,0.5)',
              padding: '16px 24px', fontSize: '14px', fontWeight: 600,
              cursor: 'pointer', transition: 'color 0.2s',
            }}
          >
            {tab}
            {activeTab === tab && (
              <motion.div
                layoutId="tabLine"
                style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: '#a3e635', borderRadius: '2px' }}
              />
            )}
          </button>
        ))}
      </div>
      
      {/* isSticky 时补位占位 */}
      {isSticky && <div style={{ height: '53px' }} />}

      {/* ③ TAB 内容区 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
          style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 40px' }}
        >
          {activeTab === '概览' && <OverviewTab />}
          {activeTab === '视频' && <VideoTab />}
          {activeTab === '播客' && <PodcastTab />}
          {activeTab === '文档' && <DocumentTab />}
          {activeTab === '资产文件' && <AssetsTab />}
        </motion.div>
      </AnimatePresence>

      {/* ④ 评论区（公共，始终显示） */}
      <CommentsSection />
    </div>
  );
}

// ============================================================================
// TAB COMPONENTS
// ============================================================================

function OverviewTab() {
  const highlights = [
    { icon: '🎯', title: '核心目标', desc: '明确数字化转型的战略方向与业务目标。' },
    { icon: '📊', title: '数据洞察', desc: '基于大数据的深度分析，驱动业务决策。' },
    { icon: '🚀', title: '创新实践', desc: '探索前沿技术在实际业务场景中的应用。' },
    { icon: '🔧', title: '技术架构', desc: '构建高可用、可扩展的云原生技术底座。' },
    { icon: '👥', title: '团队协作', desc: '打破部门壁垒，建立敏捷高效的跨职能团队。' },
    { icon: '📈', title: '业务价值', desc: '实现降本增效，创造新的业务增长点。' },
  ];

  const timeline = [
    { title: '了解背景', desc: '行业趋势与痛点分析', time: '2h', status: 'completed' },
    { title: '核心概念', desc: '数字化转型的关键要素', time: '3h', status: 'active' },
    { title: '实践案例', desc: '标杆企业成功经验分享', time: '5h', status: 'pending' },
    { title: '技术实现', desc: '架构设计与技术选型', time: '8h', status: 'pending' },
    { title: '成果验证', desc: '业务指标与价值评估', time: '4h', status: 'pending' },
  ];

  return (
    <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
      {/* 左侧 */}
      <div style={{ flex: '1 1 66%', minWidth: '300px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {highlights.map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -4, boxShadow: '0 0 20px rgba(163,230,53,0.2)' }}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '24px',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{ fontSize: '24px', marginBottom: '12px' }}>{item.icon}</div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>{item.title}</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop: '48px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px' }}>学习路径</h3>
          <div style={{ position: 'relative', paddingLeft: '20px' }}>
            {/* 垂直线 */}
            <div style={{ position: 'absolute', left: '28px', top: '10px', bottom: '10px', width: '2px', background: 'rgba(255,255,255,0.1)' }} />
            
            {timeline.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: '24px', marginBottom: '32px', position: 'relative' }}>
                <div style={{ 
                  width: '18px', height: '18px', borderRadius: '50%', 
                  background: step.status === 'completed' ? '#22c55e' : step.status === 'active' ? '#a3e635' : '#333',
                  border: `4px solid ${step.status === 'active' ? 'rgba(163,230,53,0.3)' : '#0a0a0a'}`,
                  zIndex: 2,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: step.status === 'active' ? '0 0 0 4px rgba(163,230,53,0.2)' : 'none'
                }}>
                  {step.status === 'completed' && <Check size={10} color="white" />}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 600, color: step.status === 'pending' ? 'rgba(255,255,255,0.5)' : 'white' }}>{step.title}</h4>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '10px' }}>{step.time}</span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 右侧 */}
      <div style={{ flex: '1 1 30%', minWidth: '280px' }}>
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          padding: '24px',
          backdropFilter: 'blur(12px)'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>专题信息</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>发布日期</span><span style={{ color: 'white' }}>2024-03-01</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>更新日期</span><span style={{ color: 'white' }}>2024-03-15</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>👁 浏览量</span><span style={{ color: 'white' }}>2,100</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>💾 收藏数</span><span style={{ color: 'white' }}>156</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>💬 评论数</span><span style={{ color: 'white' }}>48</span></div>
          </div>

          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'rgba(255,255,255,0.5)' }}>标签</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
            {['数字化转型', '知识管理', '创新实践', 'AI应用'].map(tag => (
              <span key={tag} style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: '4px', fontSize: '12px' }}>{tag}</span>
            ))}
          </div>

          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px', color: 'rgba(255,255,255,0.5)' }}>团队成员</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { name: '丹尼斯·维伦纽瓦', role: 'Director', img: '11' },
              { name: 'Hans Zimmer', role: 'Composer', img: '12' },
              { name: 'Greig Fraser', role: 'Cinematographer', img: '13' }
            ].map((member, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={`https://i.pravatar.cc/40?img=${member.img}`} alt={member.name} style={{ width: 36, height: 36, borderRadius: '50%' }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>{member.name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoTab() {
  const [activeVideo, setActiveVideo] = useState(0);
  const videos = [
    { title: '官方预告片 1', duration: '2:34', thumb: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=200&q=80' },
    { title: '幕后花絮', duration: '15:20', thumb: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=200&q=80' },
    { title: '导演访谈', duration: '8:45', thumb: 'https://images.unsplash.com/photo-1518131672697-611eb14bf8f6?w=200&q=80' }
  ];

  return (
    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
      {/* 左侧播放器 */}
      <div style={{ flex: '1 1 65%', minWidth: '300px' }}>
        <div style={{ 
          aspectRatio: '16/9', 
          background: '#111', 
          borderRadius: '16px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.1)',
          overflow: 'hidden',
          position: 'relative'
        }}>
          {/* 模拟播放器 */}
          <img src={videos[activeVideo].thumb} alt="Video" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(163,230,53,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Play size={32} color="black" style={{ marginLeft: 4 }} />
            </div>
          </div>
        </div>
        <div style={{ marginTop: '20px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px' }}>{videos[activeVideo].title}</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
            Explore the epic continuation of the saga. This video provides an in-depth look at the creative process and the vision behind the project.
          </p>
        </div>
      </div>

      {/* 右侧列表 */}
      <div style={{ flex: '1 1 30%', minWidth: '250px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>播放列表</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {videos.map((vid, i) => (
            <div 
              key={i} 
              onClick={() => setActiveVideo(i)}
              style={{ 
                display: 'flex', gap: '12px', padding: '8px', borderRadius: '12px', cursor: 'pointer',
                background: activeVideo === i ? 'rgba(255,255,255,0.1)' : 'transparent',
                borderLeft: activeVideo === i ? '3px solid #a3e635' : '3px solid transparent',
                transition: 'all 0.2s'
              }}
            >
              <img src={vid.thumb} alt={vid.title} style={{ width: 120, height: 68, borderRadius: '8px', objectFit: 'cover' }} />
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px', color: activeVideo === i ? '#a3e635' : 'white' }}>{vid.title}</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{vid.duration}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PodcastTab() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(2700); // 45min
  const [rate, setRate] = useState(1);

  const toggle = () => setIsPlaying(p => !p);
  const seek = (e: React.ChangeEvent<HTMLInputElement>) => setCurrentTime(Number(e.target.value));
  const formatTime = (s: number) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

  const chapters = [
    { time: 0, title: '开场白' },
    { time: 330, title: '项目背景介绍' },
    { time: 735, title: '核心挑战分析' },
    { time: 1440, title: '解决方案详解' },
    { time: 2325, title: '成果与展望' },
  ];

  return (
    <div>
      {/* 播放器卡片 */}
      <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: 32, marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
          <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=120&q=80" alt="Podcast Cover" style={{ width:120, height:120, borderRadius:12, objectFit:'cover' }} />
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>沙丘：第二部</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>丹尼斯·维伦纽瓦</div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>第 1 集 · 共45分钟</div>
          </div>
        </div>
        
        {/* 进度条 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', width: '40px' }}>{formatTime(currentTime)}</span>
          <input 
            type="range" min={0} max={duration} value={currentTime} onChange={seek}
            style={{ flex: 1, accentColor: '#a3e635', height: '4px', borderRadius: '2px', cursor: 'pointer' }} 
          />
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', width: '40px', textAlign: 'right' }}>{formatTime(duration)}</span>
        </div>

        {/* 控制按钮 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px' }}>
          <button style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }} onClick={() => setCurrentTime(Math.max(0, currentTime - 15))}>
            <Rewind size={24} />
          </button>
          <button 
            onClick={toggle}
            style={{ width: 56, height: 56, borderRadius: '50%', background: '#a3e635', color: 'black', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: 4 }} />}
          </button>
          <button style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }} onClick={() => setCurrentTime(Math.min(duration, currentTime + 15))}>
            <FastForward size={24} />
          </button>
          <select 
            value={rate} 
            onChange={e => setRate(Number(e.target.value))}
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', marginLeft: '16px', outline: 'none' }}
          >
            <option value={0.75} style={{ color: 'black' }}>0.75x</option>
            <option value={1} style={{ color: 'black' }}>1x</option>
            <option value={1.25} style={{ color: 'black' }}>1.25x</option>
            <option value={1.5} style={{ color: 'black' }}>1.5x</option>
          </select>
        </div>
      </div>

      <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: '32px' }}>
        本期内容将深入解析项目制作过程，复盘制作阶段的关键挑战与团队提出的创新解决方案。
      </p>

      <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>章节列表</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {chapters.map((chap, i) => (
          <div 
            key={i} 
            onClick={() => setCurrentTime(chap.time)}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 16px', 
              background: 'rgba(255,255,255,0.03)', borderRadius: '8px', cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.05)'
            }}
          >
            <span style={{ color: '#a3e635', fontFamily: 'monospace', fontSize: '14px' }}>{formatTime(chap.time)}</span>
            <span style={{ fontSize: '15px' }}>{chap.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DocumentTab() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(Number(scroll) * 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      {/* 顶部进度条 */}
      <div style={{ position: 'fixed', top: 0, left: 0, height: '2px', background: '#a3e635', width: `${scrollProgress}%`, zIndex: 1000, transition: 'width 0.1s' }} />

      <div style={{ display: 'flex', gap: '48px' }}>
        {/* 左侧文档区 */}
        <div style={{ flex: '1 1 70%', minWidth: '300px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '24px' }}>数字化转型实践指南</h1>
          
          <h2 id="section-1" style={{ fontSize: '24px', fontWeight: 700, marginTop: '32px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>1. 项目背景</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, marginBottom: '16px' }}>
            在当前快速变化的商业环境中，企业面临着前所未有的挑战与机遇。数字化转型已不再是可选项，而是企业生存和发展的必由之路。本项目旨在探索一套行之有效的数字化转型方法论，帮助企业在复杂多变的市场中保持竞争优势。
          </p>

          <h2 id="section-2" style={{ fontSize: '24px', fontWeight: 700, marginTop: '32px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>2. 核心方法论</h2>
          
          <h3 id="section-2-1" style={{ fontSize: '20px', fontWeight: 600, marginTop: '24px', marginBottom: '12px' }}>2.1 设计思维</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, marginBottom: '16px' }}>
            以用户为中心的设计思维是数字化转型的起点。我们需要深入了解用户的真实需求，通过同理心、定义问题、构思、原型设计和测试等环节，不断迭代优化产品与服务。
          </p>
          <blockquote style={{ borderLeft: '3px solid #a3e635', background: 'rgba(255,255,255,0.05)', padding: '16px 20px', margin: '24px 0', fontStyle: 'italic', color: 'rgba(255,255,255,0.7)' }}>
            "真正的创新不仅仅是技术的突破，更是对用户价值的深刻洞察与满足。"
          </blockquote>

          <h3 id="section-2-2" style={{ fontSize: '20px', fontWeight: 600, marginTop: '24px', marginBottom: '12px' }}>2.2 技术架构</h3>
          <div style={{ position: 'relative', background: '#1e1e1e', borderRadius: '8px', padding: '20px', margin: '16px 0', fontFamily: 'monospace', fontSize: '14px', overflowX: 'auto' }}>
            <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}>复制</div>
            <span style={{ color: '#569cd6' }}>const</span> <span style={{ color: '#dcdcaa' }}>transform</span> = <span style={{ color: '#569cd6' }}>async</span> (data) <span style={{ color: '#569cd6' }}>=&gt;</span> {'{'}<br/>
            &nbsp;&nbsp;<span style={{ color: '#c586c0' }}>return</span> <span style={{ color: '#c586c0' }}>await</span> pipeline.<span style={{ color: '#dcdcaa' }}>process</span>(data)<br/>
            {'}'}
          </div>

          <h2 id="section-3" style={{ fontSize: '24px', fontWeight: 700, marginTop: '32px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>3. 实施路径</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '16px', marginBottom: '32px' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.2)' }}>阶段</th>
                <th style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.2)' }}>周期</th>
                <th style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.2)' }}>关键产出</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>调研</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>2周</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>需求文档</td>
              </tr>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>设计</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>3周</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>原型图纸</td>
              </tr>
              <tr>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>实施</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>8周</td>
                <td style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.1)' }}>可用系统</td>
              </tr>
            </tbody>
          </table>

          <h2 id="section-4" style={{ fontSize: '24px', fontWeight: 700, marginTop: '32px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>4. 成果展示</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, marginBottom: '16px' }}>
            经过为期三个月的紧张实施，项目成功上线。系统运行稳定，各项业务指标均达到预期目标。用户反馈良好，操作效率显著提升。
          </p>
        </div>

        {/* 右侧浮动目录 */}
        <div style={{ flex: '0 0 200px', display: 'none', '@media (minWidth: 768px)': { display: 'block' } }}>
          <div style={{ position: 'sticky', top: '100px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>目录</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <li style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}># 背景</li>
              <li style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>## 方法论</li>
              <li style={{ color: '#a3e635', cursor: 'pointer', paddingLeft: '16px' }}>### 设计思维</li>
              <li style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer', paddingLeft: '16px' }}>### 技术架构</li>
              <li style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>## 实施路径</li>
              <li style={{ color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>## 成果</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AssetsTab() {
  const [filter, setFilter] = useState('全部');
  const filters = ['全部', '文档', '图片', '模型', '视频', '音频', '表格'];
  
  const mockAssets = [
    { name: 'Script_Final_Draft_v4.pdf', size: '2.4 MB', type: '文档', color: '#3b82f6', date: '2024-03-01', icon: FileText },
    { name: 'Concept_Art_Arrakis.jpg', size: '12 MB', type: '图片', color: '#8b5cf6', date: '2024-03-05', icon: ImageIcon },
    { name: 'Ornithopter_Model.obj', size: '154 MB', type: '模型', color: '#f97316', date: '2024-03-10', icon: Box },
    { name: 'BTS_Desert_Shoot.mp4', size: '1.2 GB', type: '视频', color: '#ef4444', date: '2024-03-12', icon: Video },
    { name: 'Marketing_Budget_Q1.xlsx', size: '450 KB', type: '表格', color: '#22c55e', date: '2024-03-14', icon: FileSpreadsheet },
    { name: 'Sandworm_SFX_Pack.zip', size: '850 MB', type: '音频', color: '#ec4899', date: '2024-03-15', icon: Music },
  ];

  const filteredAssets = filter === '全部' ? mockAssets : mockAssets.filter(a => a.type === filter);

  return (
    <div>
      {/* 顶部筛选栏 */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', overflowX: 'auto', paddingBottom: '8px' }}>
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              background: filter === f ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
              color: filter === f ? 'white' : 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {f} {f === '全部' ? `(${mockAssets.length})` : `(${mockAssets.filter(a => a.type === f).length})`}
          </button>
        ))}
      </div>

      {/* 文件网格 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {filteredAssets.map((asset, i) => {
          const Icon = asset.icon;
          return (
            <div
              key={i}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '16px',
                padding: '24px',
                position: 'relative',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#a3e635';
                const btn = e.currentTarget.querySelector('.download-btn') as HTMLElement;
                if (btn) btn.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                const btn = e.currentTarget.querySelector('.download-btn') as HTMLElement;
                if (btn) btn.style.opacity = '0';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div style={{ width: 48, height: 48, borderRadius: '12px', background: `${asset.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={24} color={asset.color} />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: asset.color, background: `${asset.color}15`, padding: '2px 8px', borderRadius: '4px' }}>
                  {asset.type}
                </span>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {asset.name}
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{asset.size}</span>
                <span>{asset.date}</span>
              </div>
              
              <button 
                className="download-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  recordAction(ACTION_IDS.DETAILS_ASSET_DOWNLOAD, asset.name);
                }}
                style={{
                  position: 'absolute', bottom: '20px', right: '20px',
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', opacity: 0, transition: 'opacity 0.2s', cursor: 'pointer'
                }}
              >
                <Download size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CommentsSection() {
  const comments = [
    { name: 'Alex Chen', time: '2小时前', text: '这个专题整理得太棒了！特别是技术架构部分，对我现在的项目很有启发。', img: '4' },
    { name: 'Sarah Jones', time: '5小时前', text: '播客第一集非常精彩，期待后续更新。', img: '5' },
    { name: 'Michael Wang', time: '昨天', text: '有没有关于数据迁移的具体案例可以分享？', img: '6' }
  ];
  const [commentDraft, setCommentDraft] = useState('');
  const [likes, setLikes] = useState<Record<number, boolean>>({});
  const [commentCount, setCommentCount] = useState(48);

  return (
    <section style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 40px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '24px' }}>评论 · {commentCount}</h3>
      
      {/* 评论输入框 */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '40px' }}>
        <img src="https://i.pravatar.cc/40?img=3" alt="User" style={{ width: 40, height: 40, borderRadius: '50%' }} />
        <div style={{ flex: 1 }}>
          <textarea 
            value={commentDraft}
            onChange={(event) => setCommentDraft(event.target.value)}
            placeholder="分享你的想法..." 
            style={{ 
              width: '100%', minHeight: '80px', background: 'rgba(255,255,255,0.05)', 
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', 
              padding: '16px', color: 'white', resize: 'vertical', outline: 'none',
              fontFamily: 'inherit'
            }} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button
              onClick={() => {
                if (!commentDraft.trim()) return;
                setCommentDraft('');
                setCommentCount((prev) => prev + 1);
              }}
              style={{ background: '#a3e635', color: 'black', border: 'none', borderRadius: '8px', padding: '8px 24px', fontWeight: 600, cursor: 'pointer' }}
            >
              发布评论
            </button>
          </div>
        </div>
      </div>

      {/* 评论列表 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {comments.map((comment, i) => (
          <div key={i} style={{ display: 'flex', gap: '16px' }}>
            <img src={`https://i.pravatar.cc/40?img=${comment.img}`} alt={comment.name} style={{ width: 40, height: 40, borderRadius: '50%' }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 600, fontSize: '15px' }}>{comment.name}</span>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>{comment.time}</span>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, fontSize: '15px', marginBottom: '12px' }}>
                {comment.text}
              </p>
              <div style={{ display: 'flex', gap: '16px', color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                <button
                  onClick={() => setLikes((prev) => ({ ...prev, [i]: !prev[i] }))}
                  style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Heart size={14} fill={likes[i] ? 'currentColor' : 'none'} /> {likes[i] ? '已赞' : '赞'}
                </button>
                <button
                  onClick={() => setCommentDraft(`@${comment.name} `)}
                  style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <MessageSquare size={14} /> 回复
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
