import { Channel, Stream, Category, Country, Language, MergedChannel } from './types';

const BASE_URL = 'https://iptv-org.github.io/api';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const cache: Record<string, CacheEntry<unknown>> = {};

async function fetchWithCache<T>(url: string): Promise<T> {
    const now = Date.now();
    if (cache[url] && now - cache[url].timestamp < CACHE_TTL) {
        return cache[url].data as T;
    }

    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    const data = await res.json();
    cache[url] = { data, timestamp: now };
    return data as T;
}

export async function fetchChannels(): Promise<Channel[]> {
    return fetchWithCache<Channel[]>(`${BASE_URL}/channels.json`);
}

export async function fetchStreams(): Promise<Stream[]> {
    return fetchWithCache<Stream[]>(`${BASE_URL}/streams.json`);
}

export async function fetchCategories(): Promise<Category[]> {
    return fetchWithCache<Category[]>(`${BASE_URL}/categories.json`);
}

export async function fetchCountries(): Promise<Country[]> {
    return fetchWithCache<Country[]>(`${BASE_URL}/countries.json`);
}

export async function fetchLanguages(): Promise<Language[]> {
    return fetchWithCache<Language[]>(`${BASE_URL}/languages.json`);
}

export async function fetchMergedChannels(): Promise<MergedChannel[]> {
    const [channels, streams, countries] = await Promise.all([
        fetchChannels(),
        fetchStreams(),
        fetchCountries(),
    ]);

    const streamMap = new Map<string, Stream>();
    for (const s of streams) {
        // Keep first (best) stream per channel
        if (!streamMap.has(s.channel)) {
            streamMap.set(s.channel, s);
        }
    }

    const countryMap = new Map<string, Country>();
    for (const c of countries) {
        countryMap.set(c.code, c);
    }

    return channels
        .filter((ch) => !ch.is_nsfw && !ch.closed)
        .map((ch) => {
            const stream = streamMap.get(ch.id);
            const country = countryMap.get(ch.country);
            const resolution =
                stream?.width && stream?.height
                    ? `${stream.width}x${stream.height}`
                    : null;

            return {
                id: ch.id,
                name: ch.name,
                logo: ch.logo,
                country: ch.country,
                countryName: country?.name || ch.country,
                countryFlag: country?.flag || '',
                languages: ch.languages,
                categories: ch.categories,
                streamUrl: stream?.url || null,
                streamStatus: stream?.status || 'unknown',
                resolution,
                is_nsfw: ch.is_nsfw,
                network: ch.network,
                website: ch.website,
            };
        })
        .filter((ch) => ch.streamUrl); // Only channels with streams
}

export function filterChannels(
    channels: MergedChannel[],
    filters: {
        country?: string;
        category?: string;
        language?: string;
        search?: string;
    }
): MergedChannel[] {
    let result = channels;

    if (filters.country) {
        result = result.filter(
            (ch) => ch.country.toLowerCase() === filters.country!.toLowerCase()
        );
    }

    if (filters.category) {
        result = result.filter((ch) =>
            ch.categories.some(
                (c) => c.toLowerCase() === filters.category!.toLowerCase()
            )
        );
    }

    if (filters.language) {
        result = result.filter((ch) =>
            ch.languages.some(
                (l) => l.toLowerCase() === filters.language!.toLowerCase()
            )
        );
    }

    if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
            (ch) =>
                ch.name.toLowerCase().includes(q) ||
                ch.countryName.toLowerCase().includes(q) ||
                ch.categories.some((c) => c.toLowerCase().includes(q))
        );
    }

    return result;
}
