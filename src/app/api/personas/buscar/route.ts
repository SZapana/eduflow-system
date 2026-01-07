import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET buscar persona por documento
// GET buscar persona por documento o nombre
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('query');
        const tipo = searchParams.get('tipo') || 'DNI';
        const numero = searchParams.get('numero');

        const db = getDatabase();

        // Modo Búsqueda por Nombre (Autocomplete)
        if (query) {
            const personas = db.prepare(`
                SELECT 
                    id_persona, 
                    nombres, 
                    apellidos, 
                    numero_documento,
                    CASE 
                        WHEN id_persona IN (SELECT id_persona FROM estudiantes) THEN 'Estudiante'
                        WHEN id_persona IN (SELECT id_persona FROM docentes) THEN 'Docente'
                        ELSE 'Persona'
                    END as tipo_vinculo
                FROM personas 
                WHERE nombres LIKE ? OR apellidos LIKE ? OR numero_documento LIKE ?
                LIMIT 10
            `).all(`%${query}%`, `%${query}%`, `%${query}%`);

            return NextResponse.json(personas);
        }

        // Modo Búsqueda Exacta por Documento
        if (!numero) {
            return NextResponse.json(
                { error: 'Parámetros de búsqueda requeridos' },
                { status: 400 }
            );
        }

        const persona = db.prepare(`
            SELECT 
                p.*,
                pa.nombre as pais_nombre,
                pa.nacionalidad,
                e.id_estudiante,
                e.codigo_estudiante,
                d.id_docente,
                d.codigo_docente,
                d.especialidad,
                a.id_apoderado,
                a.parentesco,
                a.ocupacion
            FROM personas p
            LEFT JOIN paises pa ON p.id_pais = pa.id_pais
            LEFT JOIN estudiantes e ON p.id_persona = e.id_persona
            LEFT JOIN docentes d ON p.id_persona = d.id_persona
            LEFT JOIN apoderados a ON p.id_persona = a.id_persona
            WHERE p.tipo_documento = ? AND p.numero_documento = ?
        `).get(tipo, numero);

        if (!persona) {
            return NextResponse.json({ found: false, persona: null });
        }

        return NextResponse.json({
            found: true,
            persona,
            roles: {
                es_estudiante: !!(persona as { id_estudiante: string | null }).id_estudiante,
                es_docente: !!(persona as { id_docente: string | null }).id_docente,
                es_apoderado: !!(persona as { id_apoderado: string | null }).id_apoderado
            }
        });
    } catch (error) {
        console.error('Error searching persona:', error);
        return NextResponse.json(
            { error: 'Error al buscar persona' },
            { status: 500 }
        );
    }
}
