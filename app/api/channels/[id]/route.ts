import { NextRequest, NextResponse } from 'next/server';
import { fetchMergedChannels } from '@/lib/api';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const channels = await fetchMergedChannels();
        const channel = channels.find((ch) => ch.id === id);

        if (!channel) {
            return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
        }

        // Find related channels (same country or category)
        const related = channels
            .filter(
                (ch) =>
                    ch.id !== channel.id &&
                    (ch.country === channel.country ||
                        ch.categories.some((c) => channel.categories.includes(c)))
            )
            .slice(0, 12);

        return NextResponse.json({ channel, related });
    } catch (error) {
        console.error('Error fetching channel:', error);
        return NextResponse.json({ error: 'Failed to fetch channel' }, { status: 500 });
    }
}
