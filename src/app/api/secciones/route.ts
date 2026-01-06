import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all secciones with grado and año info
export async function GET() {
    try {
        const db = getDatabase();
        const secciones = db.prepare(`
      SELECT s.*, g.nombre as grado_nombre, a.nombre as ano_nombre
      FROM secciones s
      JOIN grados g ON s.id_grado = g.id_grado
      JOIN anos_escolares a ON s.id_ano_escolar = a.id_ano_escolar
      WHERE s.estado = 'ACTIVA'
      ORDER BY g.nombre, s.codigo
    `).all();

        return NextResponse.json(secciones);
    } catch (error) {
        console.error('Error fetching secciones:', error);
        return NextResponse.json(
            { error: 'Error al obtener secciones' },
            { status: 500 }
        );
    }
}
