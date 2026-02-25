import { NextRequest, NextResponse } from 'next/server';
import { fetchMergedChannels, filterChannels } from '@/lib/api';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const country = searchParams.get('country') || undefined;
        const category = searchParams.get('category') || undefined;
        const language = searchParams.get('language') || undefined;
        const search = searchParams.get('search') || undefined;
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '40', 10);

        const allChannels = await fetchMergedChannels();
        const filtered = filterChannels(allChannels, { country, category, language, search });

        const start = (page - 1) * limit;
        const paginated = filtered.slice(start, start + limit);

        return NextResponse.json({
            channels: paginated,
            total: filtered.length,
            page,
            totalPages: Math.ceil(filtered.length / limit),
        });
    } catch (error) {
        console.error('Error fetching channels:', error);
        return NextResponse.json({ error: 'Failed to fetch channels' }, { status: 500 });
    }
}
