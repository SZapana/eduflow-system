import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all ambientes
export async function GET() {
    try {
        const db = getDatabase();
        const ambientes = db.prepare(`
      SELECT * FROM ambientes 
      WHERE estado = 'DISPONIBLE'
      ORDER BY nombre
    `).all();

        return NextResponse.json(ambientes);
    } catch (error) {
        console.error('Error fetching ambientes:', error);
        return NextResponse.json(
            { error: 'Error al obtener ambientes' },
            { status: 500 }
        );
    }
}
