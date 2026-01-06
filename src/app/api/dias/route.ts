import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all dias
export async function GET() {
    try {
        const db = getDatabase();
        const dias = db.prepare('SELECT * FROM dias_semana ORDER BY orden').all();

        return NextResponse.json(dias);
    } catch (error) {
        console.error('Error fetching dias:', error);
        return NextResponse.json(
            { error: 'Error al obtener días' },
            { status: 500 }
        );
    }
}
