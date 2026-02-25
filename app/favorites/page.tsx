'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ChannelCard from '@/components/ChannelCard';
import { MergedChannel } from '@/lib/types';

export default function FavoritesPage() {
    const [channels, setChannels] = useState<MergedChannel[]>([]);
    const [loading, setLoading] = useState(true);
    const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

    useEffect(() => {
        const savedIds = JSON.parse(localStorage.getItem('streamnova-favorites') || '[]') as string[];
        setFavoriteIds(savedIds);

        if (savedIds.length === 0) {
            setLoading(false);
            return;
        }

        // fetch all channels and filter to favorites
        fetch('/api/channels?limit=10000')
            .then((r) => r.json())
            .then((data) => {
                const all: MergedChannel[] = data.channels || [];
                const favChannels = all.filter((ch) => savedIds.includes(ch.id));
                setChannels(favChannels);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const toggleFavorite = (id: string) => {
        const next = favoriteIds.includes(id)
            ? favoriteIds.filter((f) => f !== id)
            : [...favoriteIds, id];
        setFavoriteIds(next);
        localStorage.setItem('streamnova-favorites', JSON.stringify(next));
        setChannels((prev) => prev.filter((ch) => next.includes(ch.id)));
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading favorites...</p>
            </div>
        );
    }

    return (
        <div className="section">
            <div className="section-header">
                <h2 className="section-title">Your Favorites</h2>
            </div>

            {channels.length === 0 ? (
                <div className="favorites-empty">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <h2>No favorites yet</h2>
                    <p>
                        Start exploring channels and click the heart icon to save your
                        favorites here.
                    </p>
                    <Link href="/explore" className="btn btn-primary">
                        Explore Channels
                    </Link>
                </div>
            ) : (
                <div className="channel-grid">
                    {channels.map((ch) => (
                        <ChannelCard
                            key={ch.id}
                            channel={ch}
                            onFavoriteToggle={toggleFavorite}
                            isFavorite={favoriteIds.includes(ch.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
