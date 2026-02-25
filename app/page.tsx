'use client';

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import Hls from 'hls.js';

const BRAND_LOGO = 'https://res.cloudinary.com/dv5jwhu5t/image/upload/v1771996801/WhatsApp_Image_2026-02-25_at_10_48_17_AM-Picsart-AiImageEnhancer_t2pvrz.jpg';

// === TYPES ===
interface Channel {
  id: string;
  name: string;
  logo: string;
  website: string;
  country: string;
  countryName: string;
  languages: string[];
  categories: string[];
  streamUrl: string | null;
}

interface CatInfo { id: string; name: string; count: number; }
interface CoInfo { code: string; name: string; flag: string; count: number; }

// === AVATAR COLORS based on channel name hash ===
const AVATAR_COLORS = [
  '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#1abc9c',
  '#3498db', '#9b59b6', '#e91e63', '#00bcd4', '#ff5722',
  '#607d8b', '#795548', '#8bc34a', '#ff9800', '#673ab7',
  '#009688', '#c2185b', '#4caf50', '#2196f3', '#ff6f00',
];

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function getAvatarColor(name: string): string {
  return AVATAR_COLORS[hashStr(name) % AVATAR_COLORS.length];
}

// Get a favicon from a website URL
function getFavicon(website: string): string | null {
  if (!website) return null;
  try {
    const domain = new URL(website).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch { return null; }
}

// === CATEGORY SVG ICONS ===
function CatIcon({ id }: { id: string }) {
  const d: Record<string, string> = {
    auto: 'M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM3 9l2-4h14l2 4M3 9h18v8H3V9Z',
    animation: 'M4 8V4h16v4M6 20h12M11 4v16',
    business: 'M20 7H4a2 2 0 0 0-2 2v10h20V9a2 2 0 0 0-2-2ZM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2',
    classic: 'M7 4v16M7 4l10 8-10 8',
    comedy: 'M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
    cooking: 'M12 2v6m0 0a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0v-2a4 4 0 0 1 4-4ZM8 22h8M12 18v4M4 8h2m12 0h2',
    culture: 'M12 2L2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
    documentary: 'M15 10l-4 4-2-2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    education: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2V3ZM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7V3Z',
    entertainment: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z',
    family: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM16 3.13a4 4 0 0 1 0 7.75',
    general: 'M2 3h20v14H2V3ZM8 21h8M12 17v4',
    kids: 'M12 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 21l-4-4m0 4l4-4M4 21l4-4m0 4l-4-4M12 12v4',
    legislative: 'M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 10v11M16 10v11M12 10v11',
    lifestyle: 'M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10ZM14.31 8l5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16L3.95 6.06M14.31 16H2.83M16.62 12l-5.74 9.94',
    movies: 'M4 8V4h16v4M6 20h12M8 4v16m8-16v16',
    music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    news: 'M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8V6Z',
    outdoor: 'M2 20l7-7m0 0l3 3 7-7 3 3M9 13l3-8 3 8',
    relax: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9ZM13.73 21a2 2 0 0 1-3.46 0',
    religious: 'M12 2v8m0 0l4-4m-4 4l-4-4M18 14v8M6 14v8M12 10v12M4 14h16',
    science: 'M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.91a1.5 1.5 0 0 0 1.313 2.09H18a1.5 1.5 0 0 0 1.31-2.09l-5.1-10.487A2 2 0 0 1 14 9.527V2M8.5 2h7M7 16h10',
    series: 'M2 3h20v14H2V3ZM8 21h8M12 17v4',
    shop: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6ZM3 6h18M16 10a4 4 0 0 1-8 0',
    sports: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM12 2a14.5 14.5 0 0 0 0 20M12 2a14.5 14.5 0 0 1 0 20M2 12h20',
    travel: 'M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z',
    weather: 'M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41M15.54 8.46a5 5 0 1 0-7.08 7.08 5 5 0 0 0 7.08-7.08Z',
    fashion: 'M20.38 3.46L16 2 12 5.5 8 2l-4.38 1.46a.5.5 0 0 0-.32.54l.9 8.2A.5.5 0 0 0 4.7 12.5L12 20l7.3-7.5a.5.5 0 0 0 .5-.3l.9-8.2a.5.5 0 0 0-.32-.54Z',
    history: 'M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  };
  const p = d[id] || d['general'];
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={p} />
    </svg>
  );
}

type TabMode = 'category' | 'country' | 'favorites' | 'recent';

export default function StreamNovaApp() {
  const [allChannels, setAllChannels] = useState<Channel[]>([]);
  const [categories, setCategories] = useState<CatInfo[]>([]);
  const [countries, setCountries] = useState<CoInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState<TabMode>('category');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [filter, setFilter] = useState('');

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  const [health, setHealth] = useState<'loading' | 'live' | 'dead'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [showPlayerHover, setShowPlayerHover] = useState(false);

  // === LOAD DATA ===
  useEffect(() => {
    setFavorites(JSON.parse(localStorage.getItem('sn_favs') || '[]'));
    setRecents(JSON.parse(localStorage.getItem('sn_recents') || '[]'));

    Promise.all([
      fetch('https://iptv-org.github.io/api/channels.json').then(r => r.json()),
      fetch('https://iptv-org.github.io/api/streams.json').then(r => r.json()),
      fetch('https://iptv-org.github.io/api/categories.json').then(r => r.json()),
      fetch('https://iptv-org.github.io/api/countries.json').then(r => r.json()),
    ]).then(([chRaw, stRaw, catRaw, coRaw]) => {
      const streamMap = new Map<string, string>();
      for (const s of stRaw) {
        if (!streamMap.has(s.channel)) streamMap.set(s.channel, s.url);
      }

      const coMap = new Map<string, { name: string; flag: string }>();
      for (const c of coRaw) coMap.set(c.code, { name: c.name, flag: c.flag });

      const merged: Channel[] = chRaw
        .filter((ch: any) => !ch.is_nsfw && !ch.closed && streamMap.has(ch.id))
        .map((ch: any) => {
          const co = coMap.get(ch.country);
          return {
            id: ch.id,
            name: ch.name,
            logo: ch.logo || '',
            website: ch.website || '',
            country: ch.country || '',
            countryName: co?.name || ch.country || '',
            languages: ch.languages || [],
            categories: ch.categories || [],
            streamUrl: streamMap.get(ch.id) || null,
          };
        });

      setAllChannels(merged);

      const catCnt = new Map<string, number>();
      for (const ch of merged) for (const c of ch.categories) catCnt.set(c, (catCnt.get(c) || 0) + 1);
      setCategories(
        catRaw
          .filter((c: any) => c.id !== 'xxx' && (catCnt.get(c.id) || 0) > 0)
          .map((c: any) => ({ id: c.id, name: c.name, count: catCnt.get(c.id) || 0 }))
          .sort((a: CatInfo, b: CatInfo) => a.name.localeCompare(b.name))
      );

      const coCnt = new Map<string, number>();
      for (const ch of merged) if (ch.country) coCnt.set(ch.country, (coCnt.get(ch.country) || 0) + 1);
      setCountries(
        coRaw
          .filter((c: any) => (coCnt.get(c.code) || 0) > 0)
          .map((c: any) => ({ code: c.code, name: c.name, flag: c.flag || '', count: coCnt.get(c.code) || 0 }))
          .sort((a: CoInfo, b: CoInfo) => a.name.localeCompare(b.name))
      );

      setLoading(false);
    }).catch(err => { console.error(err); setLoading(false); });
  }, []);

  const currentChannels = useMemo(() => {
    let chs: Channel[] = [];
    if (mode === 'favorites') chs = allChannels.filter(c => favorites.includes(c.id));
    else if (mode === 'recent') chs = recents.map(id => allChannels.find(c => c.id === id)).filter(Boolean) as Channel[];
    else if (selectedGroup) {
      if (mode === 'category') chs = allChannels.filter(c => c.categories.includes(selectedGroup));
      else chs = allChannels.filter(c => c.country === selectedGroup);
    }
    if (filter) {
      const q = filter.toLowerCase();
      chs = chs.filter(c => c.name.toLowerCase().includes(q));
    }
    return chs;
  }, [allChannels, mode, selectedGroup, filter, favorites, recents]);

  const filteredGroups = useMemo(() => {
    const q = filter.toLowerCase();
    if (mode === 'category') return categories.filter(c => c.name.toLowerCase().includes(q));
    if (mode === 'country') return countries.filter(c => c.name.toLowerCase().includes(q));
    return [];
  }, [mode, filter, categories, countries]);

  const playChannel = useCallback((ch: Channel) => {
    setActiveChannel(ch);
    setHealth('loading');
    setSidebarOpen(false);
    setRecents(prev => {
      const n = [ch.id, ...prev.filter(id => id !== ch.id)].slice(0, 50);
      localStorage.setItem('sn_recents', JSON.stringify(n));
      return n;
    });
  }, []);

  // === STOP / CLOSE PLAYER ===
  const stopPlayer = useCallback(() => {
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    if (videoRef.current) { videoRef.current.src = ''; videoRef.current.load(); }
    setActiveChannel(null);
    setHealth('loading');
  }, []);

  // === HLS ===
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !activeChannel?.streamUrl) return;
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    setHealth('loading');

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true, maxBufferLength: 30 });
      hlsRef.current = hls;
      hls.loadSource(activeChannel.streamUrl);
      hls.attachMedia(v);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { v.play().catch(() => { }); setHealth('live'); });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setHealth('dead');
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        }
      });
    } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
      v.src = activeChannel.streamUrl;
      v.addEventListener('loadedmetadata', () => { v.play().catch(() => { }); setHealth('live'); });
    }
    return () => { if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; } };
  }, [activeChannel]);

  const toggleFav = useCallback((id: string) => {
    setFavorites(prev => {
      const n = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      localStorage.setItem('sn_favs', JSON.stringify(n));
      return n;
    });
  }, []);

  const playRandom = useCallback(() => {
    if (!allChannels.length) return;
    playChannel(allChannels[Math.floor(Math.random() * allChannels.length)]);
  }, [allChannels, playChannel]);

  const showToast = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(null), 2000); }, []);
  const showChList = !!selectedGroup || mode === 'favorites' || mode === 'recent';
  const getGroupName = () => {
    if (mode === 'favorites') return 'Favorites';
    if (mode === 'recent') return 'Recent';
    if (mode === 'category') return categories.find(c => c.id === selectedGroup)?.name || selectedGroup || '';
    return countries.find(c => c.code === selectedGroup)?.name || selectedGroup || '';
  };

  const flagUrl = (code: string) => `https://flagcdn.com/w40/${code.toLowerCase()}.png`;

  return (
    <>
      <div className="app-root">
        {/* TOP HEADER */}
        <header className="top-header">
          <div className="header-brand">
            <img src={BRAND_LOGO} alt="StreamNova" style={{ width: 28, height: 28, borderRadius: 7, objectFit: 'cover' }} />
            <h1>StreamNova</h1>
          </div>
          <div className="header-right">
            <button className="header-btn header-btn-outlined desktop-only" onClick={() => showToast('Bookmark this page: Ctrl+D')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
              Bookmark App
            </button>
            <button className="header-icon-btn" onClick={() => { if (activeChannel) toggleFav(activeChannel.id); }} title="Favorites">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
            </button>
            <button className="header-btn desktop-only" onClick={playRandom}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" /></svg>
              Random
            </button>
            <button className="header-icon-btn mobile-only" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
            </button>
          </div>
        </header>

        <div className="app-body">
          {sidebarOpen && <div className="sidebar-overlay-bg mobile-only" onClick={() => setSidebarOpen(false)} />}

          {/* SIDEBAR */}
          <aside className={`sidebar ${!sidebarOpen ? 'hide-mobile' : ''}`}>
            <div className="nav-tabs">
              {([
                ['category', 'M3 3h7v7H3V3ZM14 3h7v7h-7V3ZM14 14h7v7h-7v-7ZM3 14h7v7H3v-7Z', 'Cats'],
                ['country', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2Z', 'World'],
                ['favorites', 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z', 'Favs'],
                ['recent', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6v6l4 2', 'Recent'],
              ] as [TabMode, string, string][]).map(([m, path, label]) => (
                <button key={m} className={`nav-tab ${mode === m ? 'active' : ''}`} onClick={() => { setMode(m); setSelectedGroup(null); setFilter(''); }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
                  {label}
                </button>
              ))}
            </div>

            <div className="sidebar-search">
              <div className="search-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                <input placeholder="Search all channels..." value={filter} onChange={e => setFilter(e.target.value)} />
              </div>
            </div>

            {loading ? (
              <div className="loading-center"><div className="spinner" /><p>Loading channels...</p></div>
            ) : showChList ? (
              <>
                <div className="ch-list-header">
                  {(mode === 'category' || mode === 'country') && (
                    <button className="back-btn" onClick={() => setSelectedGroup(null)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    </button>
                  )}
                  <span className="ch-list-title">{getGroupName()}</span>
                </div>
                <div className="channel-list">
                  {currentChannels.length === 0 ? (
                    <div className="empty-state">
                      <p>{mode === 'favorites' ? 'No favorites yet.' : mode === 'recent' ? 'No recently watched.' : 'No channels found.'}</p>
                    </div>
                  ) : currentChannels.map(ch => (
                    <ChItem key={ch.id} ch={ch} isActive={activeChannel?.id === ch.id} onPlay={() => playChannel(ch)} />
                  ))}
                </div>
              </>
            ) : (
              <div className="group-list">
                {filteredGroups.length === 0 ? (
                  <div className="empty-state"><p>No results.</p></div>
                ) : mode === 'category' ? (
                  (filteredGroups as CatInfo[]).map(g => (
                    <button key={g.id} className="group-item" onClick={() => { setSelectedGroup(g.id); setFilter(''); }}>
                      <span className="group-item-icon"><CatIcon id={g.id} /></span>
                      <span className="group-item-name">{g.name}</span>
                      <span className="group-item-arrow"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg></span>
                    </button>
                  ))
                ) : (
                  (filteredGroups as CoInfo[]).map(g => (
                    <button key={g.code} className="group-item" onClick={() => { setSelectedGroup(g.code); setFilter(''); }}>
                      <span className="group-item-icon"><img src={flagUrl(g.code)} alt={g.name} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} /></span>
                      <span className="group-item-name">{g.name}</span>
                      <span className="group-item-arrow"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg></span>
                    </button>
                  ))
                )}
              </div>
            )}

            <div className="sidebar-footer">
              <a href="#">© Privacy</a>
              <a href="#">⊘ DMCA</a>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="main-content">
            {activeChannel ? (
              <>
                <div
                  className="player-area"
                  onMouseEnter={() => setShowPlayerHover(true)}
                  onMouseLeave={() => setShowPlayerHover(false)}
                >
                  <div className="player-wrap">
                    <video ref={videoRef} controls playsInline />

                    {/* HOVER OVERLAY - Close / Stop controls */}
                    {showPlayerHover && health !== 'loading' && (
                      <div className="player-hover-controls">
                        <button className="player-hover-btn" title="Stop & Close" onClick={stopPlayer}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                        </button>
                        <button className="player-hover-btn" title="Random Channel" onClick={playRandom}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" /></svg>
                        </button>
                        <button className="player-hover-btn" title={favorites.includes(activeChannel.id) ? 'Remove Favorite' : 'Add Favorite'} onClick={() => toggleFav(activeChannel.id)}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill={favorites.includes(activeChannel.id) ? '#ef4444' : 'none'} stroke={favorites.includes(activeChannel.id) ? '#ef4444' : 'currentColor'} strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                        </button>
                        <button className="player-hover-btn" title="Copy Stream URL" onClick={() => { if (activeChannel.streamUrl) { navigator.clipboard.writeText(activeChannel.streamUrl); showToast('Stream URL copied!'); } }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                        </button>
                      </div>
                    )}

                    {health === 'loading' && (
                      <div className="player-overlay">
                        <div className="spinner" />
                        <p>Loading {activeChannel.name}...</p>
                      </div>
                    )}
                    {health === 'dead' && (
                      <div className="player-overlay">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--red-500)" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                        <p style={{ color: 'var(--text-200)', fontWeight: 600, fontSize: '0.95rem' }}>Stream Unavailable</p>
                        <p>This channel may be offline or geo-blocked.</p>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                          <button className="btn-sm btn-emerald" onClick={() => { setHealth('loading'); hlsRef.current?.startLoad(); }}>Retry</button>
                          <button className="btn-sm btn-zinc" onClick={stopPlayer}>Close</button>
                          <button className="btn-sm btn-emerald" onClick={playRandom}>Random</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* PLAYER INFO BAR */}
                <div className="player-bar">
                  <ChannelAvatar ch={activeChannel} size={36} />
                  <div className="bar-info">
                    <div className="bar-name">{activeChannel.name}</div>
                    <div className="bar-meta">
                      <span>{activeChannel.countryName}</span>
                      {activeChannel.categories[0] && <span>· {activeChannel.categories[0]}</span>}
                      <span><span className={`health-dot ${health}`} />{health === 'loading' ? 'Connecting…' : health === 'live' ? 'Live' : 'Offline'}</span>
                    </div>
                  </div>
                  <div className="bar-actions">
                    <button className={`bar-icon-btn ${favorites.includes(activeChannel.id) ? 'fav-active' : ''}`} onClick={() => toggleFav(activeChannel.id)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={favorites.includes(activeChannel.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                    </button>
                    <button className="bar-icon-btn" onClick={() => { navigator.clipboard.writeText(window.location.href); showToast('Link copied!'); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
                    </button>
                    <button className="bar-icon-btn" onClick={stopPlayer} title="Stop">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                    <button className="bar-icon-btn" onClick={playRandom}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" /></svg>
                    </button>
                  </div>
                </div>

                {/* Adsterra Native Banner — below player bar */}
                <NativeBannerAd />
              </>
            ) : (
              <div className="welcome">
                <div className="welcome-icon">
                  <img src={BRAND_LOGO} alt="StreamNova" style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover' }} />
                </div>
                <h1>Watch Free TV <span className="em">Online</span></h1>
                <p>Access over {allChannels.length > 0 ? allChannels.length.toLocaleString() + '+' : '10,000+'} live channels globally. No registration • 100% Free</p>
                <button className="btn-bookmark" onClick={() => showToast('Press Ctrl+D to bookmark!')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
                  Bookmark App
                </button>

                {/* Adsterra Banner 468x60 — on welcome screen */}
                <BannerAd />
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

// === CHANNEL AVATAR: tries favicon from website, then colored letter ===
function ChannelAvatar({ ch, size = 32 }: { ch: Channel; size?: number }) {
  const [useFavicon, setUseFavicon] = useState(true);
  const faviconUrl = getFavicon(ch.website);
  const color = getAvatarColor(ch.name);
  const letter = ch.name.charAt(0).toUpperCase();

  return (
    <div className="ch-logo" style={{ width: size, height: size }}>
      {useFavicon && faviconUrl ? (
        <img src={faviconUrl} alt="" onError={() => setUseFavicon(false)} loading="lazy" referrerPolicy="no-referrer"
          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} />
      ) : (
        <span className="ch-logo-letter" style={{ background: color, width: size, height: size, fontSize: size * 0.38 }}>
          {letter}
        </span>
      )}
    </div>
  );
}

// === Channel List Item ===
function ChItem({ ch, isActive, onPlay }: { ch: Channel; isActive: boolean; onPlay: () => void }) {
  return (
    <button className={`ch-item ${isActive ? 'active' : ''}`} onClick={onPlay}>
      <ChannelAvatar ch={ch} size={32} />
      <div className="ch-info">
        <div className="ch-name">{ch.name}</div>
        <div className="ch-meta">
          <span className="ch-meta-dot" />
          {ch.categories[0] || 'Undefined'}
        </div>
      </div>
    </button>
  );
}

// === ADSTERRA: Native Banner Ad (below player) ===
function NativeBannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!containerRef.current) return;
    const s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    s.src = 'https://pl28790139.effectivegatecpm.com/ee88b9812db2903c4f2737d474a679e3/invoke.js';
    containerRef.current.appendChild(s);
  }, []);
  return (
    <div className="ad-native-wrap">
      <div ref={containerRef} id="container-ee88b9812db2903c4f2737d474a679e3" />
    </div>
  );
}

// === ADSTERRA: Banner 468x60 Ad (welcome screen) ===
function BannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!containerRef.current) return;
    const w = window as any;
    w.atOptions = {
      key: '88a1aa486360fe3515f9891b87eeb0b1',
      format: 'iframe',
      height: 60,
      width: 468,
      params: {},
    };
    const s = document.createElement('script');
    s.src = 'https://www.highperformanceformat.com/88a1aa486360fe3515f9891b87eeb0b1/invoke.js';
    containerRef.current.appendChild(s);
  }, []);
  return (
    <div className="ad-banner-wrap" ref={containerRef} />
  );
}
