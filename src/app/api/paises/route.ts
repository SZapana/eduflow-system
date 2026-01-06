import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all paises
export async function GET() {
    try {
        const db = getDatabase();
        const paises = db.prepare(`
      SELECT * FROM paises 
      WHERE estado = 'ACTIVO'
      ORDER BY nombre ASC
    `).all();

        return NextResponse.json(paises);
    } catch (error) {
        console.error('Error fetching paises:', error);
        return NextResponse.json(
            { error: 'Error al obtener países' },
            { status: 500 }
        );
    }
}
