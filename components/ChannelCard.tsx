'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MergedChannel } from '@/lib/types';

interface ChannelCardProps {
    channel: MergedChannel;
    onFavoriteToggle?: (id: string) => void;
    isFavorite?: boolean;
}

export default function ChannelCard({ channel, onFavoriteToggle, isFavorite }: ChannelCardProps) {
    const [imgError, setImgError] = useState(false);

    const statusColor =
        channel.streamStatus === 'online'
            ? 'var(--success)'
            : channel.streamStatus === 'error'
                ? 'var(--error)'
                : 'var(--warning)';

    const statusLabel =
        channel.streamStatus === 'online'
            ? 'Live'
            : channel.streamStatus === 'error'
                ? 'Offline'
                : 'Unknown';

    return (
        <div className="channel-card">
            <Link href={`/watch/${encodeURIComponent(channel.id)}`} className="channel-card-link">
                <div className="channel-card-image">
                    {!imgError && channel.logo ? (
                        <img
                            src={channel.logo}
                            alt={channel.name}
                            onError={() => setImgError(true)}
                            loading="lazy"
                        />
                    ) : (
                        <div className="channel-card-placeholder">
                            <span>{channel.name.charAt(0).toUpperCase()}</span>
                        </div>
                    )}
                    <div className="channel-status" style={{ background: statusColor }}>
                        {statusLabel}
                    </div>
                    {channel.resolution && (
                        <div className="channel-resolution">{channel.resolution.includes('1920') ? 'HD' : channel.resolution.includes('1280') ? '720p' : 'SD'}</div>
                    )}
                </div>
                <div className="channel-card-info">
                    <h3 className="channel-name">{channel.name}</h3>
                    <div className="channel-meta">
                        <span className="channel-country">
                            {channel.countryFlag} {channel.countryName}
                        </span>
                    </div>
                    {channel.categories.length > 0 && (
                        <div className="channel-categories">
                            {channel.categories.slice(0, 2).map((cat) => (
                                <span key={cat} className="category-badge">{cat}</span>
                            ))}
                        </div>
                    )}
                </div>
            </Link>
            {onFavoriteToggle && (
                <button
                    className={`favorite-btn ${isFavorite ? 'active' : ''}`}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onFavoriteToggle(channel.id);
                    }}
                    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? 'var(--accent)' : 'none'} stroke={isFavorite ? 'var(--accent)' : 'currentColor'} strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                </button>
            )}
        </div>
    );
}
