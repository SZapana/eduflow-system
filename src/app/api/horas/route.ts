import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all horas academicas
export async function GET() {
    try {
        const db = getDatabase();
        const horas = db.prepare('SELECT * FROM horas_academicas ORDER BY numero_hora').all();

        return NextResponse.json(horas);
    } catch (error) {
        console.error('Error fetching horas:', error);
        return NextResponse.json(
            { error: 'Error al obtener horas' },
            { status: 500 }
        );
    }
}
