'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import VideoPlayer from '@/components/VideoPlayer';
import { MergedChannel } from '@/lib/types';

export default function WatchPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [channel, setChannel] = useState<MergedChannel | null>(null);
    const [related, setRelated] = useState<MergedChannel[]>([]);
    const [health, setHealth] = useState<'working' | 'slow' | 'offline' | 'checking'>('checking');
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        const favs = JSON.parse(localStorage.getItem('streamnova-favorites') || '[]');
        setIsFavorite(favs.includes(id));

        fetch(`/api/channels/${encodeURIComponent(id)}`)
            .then((r) => r.json())
            .then((data) => {
                setChannel(data.channel || null);
                setRelated(data.related || []);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    const toggleFavorite = () => {
        const favs = JSON.parse(localStorage.getItem('streamnova-favorites') || '[]');
        const next = favs.includes(id) ? favs.filter((f: string) => f !== id) : [...favs, id];
        localStorage.setItem('streamnova-favorites', JSON.stringify(next));
        setIsFavorite(!isFavorite);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading channel...</p>
            </div>
        );
    }

    if (!channel) {
        return (
            <div className="loading-container">
                <h2>Channel not found</h2>
                <p>The channel you&apos;re looking for doesn&apos;t exist.</p>
                <Link href="/explore" className="btn btn-primary">Browse Channels</Link>
            </div>
        );
    }

    return (
        <div className="watch-layout">
            <div className="watch-main">
                {channel.streamUrl && (
                    <VideoPlayer
                        url={channel.streamUrl}
                        channelName={channel.name}
                        onHealthChange={setHealth}
                    />
                )}

                <div className="watch-info">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                        <h1>{channel.name}</h1>
                        <button
                            className={`btn ${isFavorite ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={toggleFavorite}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? 'white' : 'none'} stroke="currentColor" strokeWidth="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                            {isFavorite ? 'Favorited' : 'Favorite'}
                        </button>
                    </div>

                    <div className="watch-meta">
                        <span className="watch-meta-item">
                            {channel.countryFlag} {channel.countryName}
                        </span>
                        {channel.categories.map((cat) => (
                            <span key={cat} className="category-badge">{cat}</span>
                        ))}
                        <div className={`health-badge ${health}`}>
                            <span className="health-dot" />
                            {health === 'checking' ? 'Checking...' : health === 'working' ? 'Working' : health === 'slow' ? 'Slow' : 'Offline'}
                        </div>
                        {channel.resolution && (
                            <span className="watch-meta-item">{channel.resolution}</span>
                        )}
                    </div>
                </div>
            </div>

            <aside className="watch-sidebar">
                <h3>Related Channels</h3>
                <div className="related-channels">
                    {related.map((ch) => (
                        <Link key={ch.id} href={`/watch/${encodeURIComponent(ch.id)}`} className="related-channel">
                            <div className="related-channel-logo">
                                {ch.logo ? (
                                    <img src={ch.logo} alt={ch.name} />
                                ) : (
                                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{ch.name.charAt(0)}</span>
                                )}
                            </div>
                            <div className="related-channel-info">
                                <h4>{ch.name}</h4>
                                <p>{ch.countryFlag} {ch.countryName}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </aside>
        </div>
    );
}
