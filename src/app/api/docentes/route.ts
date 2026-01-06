import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all docentes with persona info
export async function GET() {
    try {
        const db = getDatabase();
        const docentes = db.prepare(`
      SELECT d.*, p.nombres, p.apellidos, p.email, p.telefono
      FROM docentes d
      JOIN personas p ON d.id_persona = p.id_persona
      WHERE d.estado = 'ACTIVO'
      ORDER BY p.apellidos, p.nombres
    `).all();

        return NextResponse.json(docentes);
    } catch (error) {
        console.error('Error fetching docentes:', error);
        return NextResponse.json(
            { error: 'Error al obtener docentes' },
            { status: 500 }
        );
    }
}
