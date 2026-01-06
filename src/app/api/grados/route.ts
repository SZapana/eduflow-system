import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all grados with nivel info
export async function GET() {
    try {
        const db = getDatabase();
        const grados = db.prepare(`
      SELECT g.*, n.nombre as nivel_nombre
      FROM grados g
      JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
      ORDER BY n.orden, g.orden
    `).all();

        return NextResponse.json(grados);
    } catch (error) {
        console.error('Error fetching grados:', error);
        return NextResponse.json(
            { error: 'Error al obtener grados' },
            { status: 500 }
        );
    }
}
