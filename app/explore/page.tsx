'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ChannelCard from '@/components/ChannelCard';
import { MergedChannel } from '@/lib/types';

const REGION_COUNTRIES: Record<string, string[]> = {
    'asia': ['AF', 'AM', 'AZ', 'BH', 'BD', 'BT', 'BN', 'KH', 'CN', 'CY', 'GE', 'IN', 'ID', 'IR', 'IQ', 'IL', 'JP', 'JO', 'KZ', 'KW', 'KG', 'LA', 'LB', 'MY', 'MV', 'MN', 'MM', 'NP', 'KP', 'OM', 'PK', 'PS', 'PH', 'QA', 'SA', 'SG', 'KR', 'LK', 'SY', 'TW', 'TJ', 'TH', 'TL', 'TR', 'TM', 'AE', 'UZ', 'VN', 'YE'],
    'europe': ['AL', 'AD', 'AT', 'BY', 'BE', 'BA', 'BG', 'HR', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'XK', 'LV', 'LI', 'LT', 'LU', 'MK', 'MT', 'MD', 'MC', 'ME', 'NL', 'NO', 'PL', 'PT', 'RO', 'RU', 'SM', 'RS', 'SK', 'SI', 'ES', 'SE', 'CH', 'UA', 'GB', 'VA'],
    'north-america': ['AG', 'BS', 'BB', 'BZ', 'CA', 'CR', 'CU', 'DM', 'DO', 'SV', 'GD', 'GT', 'HT', 'HN', 'JM', 'MX', 'NI', 'PA', 'KN', 'LC', 'VC', 'TT', 'US'],
    'south-america': ['AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'GY', 'PY', 'PE', 'SR', 'UY', 'VE'],
    'africa': ['DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CD', 'CG', 'CI', 'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG', 'RW', 'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW'],
    'oceania': ['AU', 'FJ', 'KI', 'MH', 'FM', 'NR', 'NZ', 'PW', 'PG', 'WS', 'SB', 'TO', 'TV', 'VU'],
};

function ExploreContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [channels, setChannels] = useState<MergedChannel[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState<{
        categories: { id: string; name: string }[];
        countries: { code: string; name: string; flag: string }[];
    }>({ categories: [], countries: [] });
    const [favorites, setFavorites] = useState<string[]>([]);

    const country = searchParams.get('country') || '';
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search') || '';
    const region = searchParams.get('region') || '';

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('streamnova-favorites') || '[]');
        setFavorites(saved);

        fetch('/api/filters')
            .then((r) => r.json())
            .then((data) => {
                setFilters({
                    categories: (data.categories || []).filter((c: { id: string }) => c.id !== 'xxx'),
                    countries: data.countries || [],
                });
            })
            .catch(console.error);
    }, []);

    const fetchChannels = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (country) params.set('country', country);
            if (category) params.set('category', category);
            if (search) params.set('search', search);
            params.set('page', page.toString());
            params.set('limit', '40');

            const res = await fetch(`/api/channels?${params}`);
            const data = await res.json();

            let chs = data.channels || [];

            // Client-side region filter
            if (region && REGION_COUNTRIES[region]) {
                const regionCodes = REGION_COUNTRIES[region];
                chs = chs.filter((ch: MergedChannel) =>
                    regionCodes.includes(ch.country.toUpperCase())
                );
            }

            setChannels(chs);
            setTotal(region ? chs.length : data.total || 0);
            setTotalPages(region ? 1 : data.totalPages || 1);
        } catch (e) {
            console.error('Failed to fetch channels:', e);
        } finally {
            setLoading(false);
        }
    }, [country, category, search, page, region]);

    useEffect(() => {
        fetchChannels();
    }, [fetchChannels]);

    const updateFilter = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        params.delete('page');
        setPage(1);
        router.push(`/explore?${params.toString()}`);
    };

    const clearFilter = (key: string) => {
        updateFilter(key, '');
    };

    const toggleFavorite = (id: string) => {
        setFavorites((prev) => {
            const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
            localStorage.setItem('streamnova-favorites', JSON.stringify(next));
            return next;
        });
    };

    // Get top countries that have channels
    const topCountries = filters.countries.slice(0, 30);

    return (
        <div className="explore-layout">
            {/* SIDEBAR */}
            <aside className="explore-sidebar">
                {/* Categories */}
                <div className="filter-group">
                    <div className="filter-group-title">Categories</div>
                    <div className="filter-options">
                        <button
                            className={`filter-option ${!category ? 'active' : ''}`}
                            onClick={() => clearFilter('category')}
                        >
                            All categories
                        </button>
                        {filters.categories.map((cat) => (
                            <button
                                key={cat.id}
                                className={`filter-option ${category === cat.id ? 'active' : ''}`}
                                onClick={() => updateFilter('category', cat.id)}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Countries */}
                <div className="filter-group">
                    <div className="filter-group-title">Countries</div>
                    <div className="filter-options">
                        <button
                            className={`filter-option ${!country ? 'active' : ''}`}
                            onClick={() => clearFilter('country')}
                        >
                            All countries
                        </button>
                        {topCountries.map((c) => (
                            <button
                                key={c.code}
                                className={`filter-option ${country === c.code ? 'active' : ''}`}
                                onClick={() => updateFilter('country', c.code)}
                            >
                                {c.flag} {c.name}
                            </button>
                        ))}
                    </div>
                </div>
            </aside>

            {/* MAIN */}
            <div className="explore-main">
                <div className="explore-toolbar">
                    <div>
                        <h2>
                            {search
                                ? `Results for "${search}"`
                                : category
                                    ? `${category.charAt(0).toUpperCase() + category.slice(1)} Channels`
                                    : region
                                        ? `${region.charAt(0).toUpperCase() + region.slice(1).replace('-', ' ')} Channels`
                                        : 'All Channels'}
                        </h2>
                        <p>{total.toLocaleString()} channels found</p>
                    </div>
                    <div className="active-filters">
                        {country && (
                            <div className="active-filter">
                                {country}
                                <button onClick={() => clearFilter('country')}>×</button>
                            </div>
                        )}
                        {category && (
                            <div className="active-filter">
                                {category}
                                <button onClick={() => clearFilter('category')}>×</button>
                            </div>
                        )}
                        {search && (
                            <div className="active-filter">
                                {search}
                                <button onClick={() => clearFilter('search')}>×</button>
                            </div>
                        )}
                        {region && (
                            <div className="active-filter">
                                {region}
                                <button onClick={() => clearFilter('region')}>×</button>
                            </div>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="skeleton-grid">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div key={i} className="skeleton-card">
                                <div className="skeleton-image" />
                                <div className="skeleton-info">
                                    <div className="skeleton-line" />
                                    <div className="skeleton-line" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : channels.length === 0 ? (
                    <div className="loading-container">
                        <p>No channels found. Try adjusting your filters.</p>
                    </div>
                ) : (
                    <>
                        <div className="channel-grid">
                            {channels.map((ch) => (
                                <ChannelCard
                                    key={ch.id}
                                    channel={ch}
                                    onFavoriteToggle={toggleFavorite}
                                    isFavorite={favorites.includes(ch.id)}
                                />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                >
                                    Previous
                                </button>
                                <span className="pagination-info">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default function ExplorePage() {
    return (
        <Suspense
            fallback={
                <div className="loading-container">
                    <div className="spinner" />
                    <p>Loading channels...</p>
                </div>
            }
        >
            <ExploreContent />
        </Suspense>
    );
}
