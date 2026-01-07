import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // Get estudiante's persona
        const estudiante = db.prepare(`
            SELECT id_persona FROM estudiantes WHERE id_estudiante = ?
        `).get(params.id) as { id_persona: string } | undefined;

        if (!estudiante) {
            return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 });
        }

        // Get migration info
        const migracion = db.prepare(`
            SELECT 
                im.*,
                p.nombre as pais_procedencia_nombre
            FROM informacion_migratoria im
            LEFT JOIN paises p ON im.pais_procedencia = p.id_pais
            WHERE im.id_persona = ?
        `).get(estudiante.id_persona);

        if (!migracion) {
            return NextResponse.json({ error: 'No se encontró información migratoria' }, { status: 404 });
        }

        return NextResponse.json(migracion);
    } catch (error) {
        console.error('Error fetching migracion:', error);
        return NextResponse.json(
            { error: 'Error al obtener información migratoria' },
            { status: 500 }
        );
    }
}
