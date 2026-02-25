export interface Channel {
    id: string;
    name: string;
    alt_names: string[];
    network: string | null;
    owners: string[];
    country: string;
    subdivision: string | null;
    city: string | null;
    broadcast_area: string[];
    languages: string[];
    categories: string[];
    is_nsfw: boolean;
    launched: string | null;
    closed: string | null;
    replaced_by: string | null;
    website: string | null;
    logo: string;
}

export interface Stream {
    channel: string;
    url: string;
    http_referrer: string | null;
    user_agent: string | null;
    status: string;
    width: number | null;
    height: number | null;
    bitrate: number | null;
}

export interface Category {
    id: string;
    name: string;
}

export interface Country {
    code: string;
    name: string;
    flag: string;
    languages: string[];
}

export interface Language {
    code: string;
    name: string;
}

export interface MergedChannel {
    id: string;
    name: string;
    logo: string;
    country: string;
    countryName: string;
    countryFlag: string;
    languages: string[];
    categories: string[];
    streamUrl: string | null;
    streamStatus: string;
    resolution: string | null;
    is_nsfw: boolean;
    network: string | null;
    website: string | null;
}

export interface StreamHealth {
    status: 'working' | 'slow' | 'offline' | 'unknown' | 'checking';
    responseTime?: number;
    errorType?: string;
    lastValidated: number;
}

export type Region = {
    name: string;
    code: string;
    countries: Country[];
};
