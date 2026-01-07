import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET students enrolled in a specific section
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const seccionId = params.id;

        const estudiantes = db.prepare(`
            SELECT 
                e.id_estudiante,
                e.codigo_estudiante,
                e.estado as estado_estudiante,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.email,
                p.telefono
            FROM matriculas m
            INNER JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            WHERE m.id_seccion = ? AND m.estado = 'ACTIVA'
            ORDER BY p.apellidos, p.nombres
        `).all(seccionId);

        return NextResponse.json(estudiantes);
    } catch (error) {
        console.error('Error fetching students for section:', error);
        return NextResponse.json({ error: 'Error al obtener estudiantes' }, { status: 500 });
    }
}
