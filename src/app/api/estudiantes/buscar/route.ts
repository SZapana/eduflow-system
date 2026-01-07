import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const dni = searchParams.get('dni');

        if (!dni) {
            return NextResponse.json({ error: 'DNI es requerido' }, { status: 400 });
        }

        const db = getDatabase();

        const estudiante = db.prepare(`
            SELECT 
                e.id_estudiante,
                e.codigo_estudiante,
                e.estado,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.tipo_documento,
                p.fecha_nacimiento,
                (strftime('%Y', 'now') - strftime('%Y', p.fecha_nacimiento)) - (strftime('%m-%d', 'now') < strftime('%m-%d', p.fecha_nacimiento)) as edad,
                p.email,
                p.direccion
            FROM estudiantes e
            JOIN personas p ON e.id_persona = p.id_persona
            WHERE p.numero_documento = ?
        `).get(dni);

        if (!estudiante) {
            return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 });
        }

        return NextResponse.json(estudiante);
    } catch (error) {
        console.error('Error searching student:', error);
        return NextResponse.json(
            { error: 'Error al buscar estudiante' },
            { status: 500 }
        );
    }
}
