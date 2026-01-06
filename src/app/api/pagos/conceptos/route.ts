import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    try {
        const db = getDatabase();
        // Assuming concepts are stored in a table like 'conceptos_pago' or similar. 
        // If table doesn't exist in original schema, I might have to rely on seeds or create it.
        // Looking at seed logic later, assuming table exists or I'll create it via seed if needed. 
        // The schema usually has it.
        const conceptos = db.prepare('SELECT * FROM conceptos_pago ORDER BY nombre').all();
        return NextResponse.json(conceptos);
    } catch (error) {
        console.error('Error fetching conceptos:', error);
        return NextResponse.json(
            { error: 'Error al obtener conceptos' },
            { status: 500 }
        );
    }
}
