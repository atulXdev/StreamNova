'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';

interface VideoPlayerProps {
    url: string;
    channelName: string;
    onHealthChange?: (status: 'working' | 'slow' | 'offline' | 'checking') => void;
}

export default function VideoPlayer({ url, channelName, onHealthChange }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const [status, setStatus] = useState<'loading' | 'playing' | 'error'>('loading');
    const [errorMsg, setErrorMsg] = useState('');
    const [retryCount, setRetryCount] = useState(0);

    const initPlayer = useCallback(() => {
        const video = videoRef.current;
        if (!video || !url) return;

        // Cleanup previous
        if (hlsRef.current) {
            hlsRef.current.destroy();
            hlsRef.current = null;
        }

        setStatus('loading');
        setErrorMsg('');
        onHealthChange?.('checking');

        if (Hls.isSupported()) {
            const hls = new Hls({
                enableWorker: true,
                lowLatencyMode: true,
                maxBufferLength: 30,
                maxMaxBufferLength: 60,
                startFragPrefetch: true,
            });
            hlsRef.current = hls;

            hls.loadSource(url);
            hls.attachMedia(video);

            const startTime = Date.now();

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                const elapsed = Date.now() - startTime;
                video.play().catch(() => { });
                setStatus('playing');
                onHealthChange?.(elapsed > 5000 ? 'slow' : 'working');
            });

            hls.on(Hls.Events.ERROR, (_, data) => {
                if (data.fatal) {
                    setStatus('error');
                    onHealthChange?.('offline');
                    switch (data.type) {
                        case Hls.ErrorTypes.NETWORK_ERROR:
                            setErrorMsg('Network error — the stream may be unavailable or geo-blocked.');
                            if (retryCount < 2) {
                                setTimeout(() => {
                                    setRetryCount((c) => c + 1);
                                    hls.startLoad();
                                }, 3000);
                            }
                            break;
                        case Hls.ErrorTypes.MEDIA_ERROR:
                            setErrorMsg('Media error — trying to recover...');
                            hls.recoverMediaError();
                            break;
                        default:
                            setErrorMsg('An unexpected error occurred.');
                            hls.destroy();
                            break;
                    }
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari native HLS
            video.src = url;
            video.addEventListener('loadedmetadata', () => {
                video.play().catch(() => { });
                setStatus('playing');
                onHealthChange?.('working');
            });
            video.addEventListener('error', () => {
                setStatus('error');
                setErrorMsg('Failed to load stream.');
                onHealthChange?.('offline');
            });
        } else {
            setStatus('error');
            setErrorMsg('HLS playback is not supported in this browser.');
            onHealthChange?.('offline');
        }
    }, [url, onHealthChange, retryCount]);

    useEffect(() => {
        initPlayer();
        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
        };
    }, [initPlayer]);

    const handleRetry = () => {
        setRetryCount(0);
        initPlayer();
    };

    return (
        <div className="video-player-wrapper">
            <div className="video-player-container">
                <video
                    ref={videoRef}
                    className="video-player"
                    controls
                    playsInline
                    poster=""
                />
                {status === 'loading' && (
                    <div className="video-overlay">
                        <div className="video-loader">
                            <div className="spinner" />
                            <p>Loading {channelName}...</p>
                        </div>
                    </div>
                )}
                {status === 'error' && (
                    <div className="video-overlay error">
                        <div className="video-error">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            <p>{errorMsg}</p>
                            <button className="btn btn-primary" onClick={handleRetry}>
                                Retry Stream
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
