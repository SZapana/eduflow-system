import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET apoderados for a student
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const apoderados = db.prepare(`
      SELECT 
        a.*,
        p.nombres,
        p.apellidos,
        p.telefono,
        p.email,
        ea.es_principal
      FROM estudiante_apoderado ea
      JOIN apoderados a ON ea.id_apoderado = a.id_apoderado
      JOIN personas p ON a.id_persona = p.id_persona
      WHERE ea.id_estudiante = ?
      ORDER BY ea.es_principal DESC, p.apellidos
    `).all(params.id);

        return NextResponse.json(apoderados);
    } catch (error) {
        console.error('Error fetching apoderados:', error);
        return NextResponse.json(
            { error: 'Error al obtener apoderados' },
            { status: 500 }
        );
    }
}
