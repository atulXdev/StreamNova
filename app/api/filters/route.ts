import { NextResponse } from 'next/server';
import { fetchCategories, fetchCountries, fetchLanguages } from '@/lib/api';

export async function GET() {
    try {
        const [categories, countries, languages] = await Promise.all([
            fetchCategories(),
            fetchCountries(),
            fetchLanguages(),
        ]);

        return NextResponse.json({ categories, countries, languages });
    } catch (error) {
        console.error('Error fetching filters:', error);
        return NextResponse.json({ error: 'Failed to fetch filters' }, { status: 500 });
    }
}
