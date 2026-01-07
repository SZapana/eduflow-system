import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET single matricula
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const matricula = db.prepare(`
            SELECT 
                m.*,
                e.codigo_estudiante, e.es_internacional,
                p.nombres, p.apellidos, p.numero_documento,
                s.codigo as seccion_codigo,
                g.nombre as grado_nombre,
                n.nombre as nivel_nombre,
                ae.nombre as ano_escolar_nombre
            FROM matriculas m
            INNER JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            INNER JOIN grados g ON s.id_grado = g.id_grado
            INNER JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE m.id_matricula = ?
        `).get(params.id);

        if (!matricula) {
            return NextResponse.json({ error: 'Matrícula no encontrada' }, { status: 404 });
        }

        return NextResponse.json(matricula);
    } catch (error) {
        console.error('Error fetching matricula:', error);
        return NextResponse.json({ error: 'Error al obtener matrícula' }, { status: 500 });
    }
}

// PUT update matricula (mainly for status changes)
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const data = await request.json();
        const db = getDatabase();

        const existing = db.prepare('SELECT * FROM matriculas WHERE id_matricula = ?').get(params.id);
        if (!existing) {
            return NextResponse.json({ error: 'Matrícula no encontrada' }, { status: 404 });
        }

        // Update status
        if (data.estado) {
            db.prepare('UPDATE matriculas SET estado = ? WHERE id_matricula = ?').run(data.estado, params.id);

            // If changing to ANULADA (conceptually RETIRADO for the enrollment), update student status
            if (data.estado === 'ANULADA') {
                const mat = existing as { id_estudiante: string };
                // We mark the student as RETIRADO when their enrollment is annulled via this flow
                db.prepare(`UPDATE estudiantes SET estado = 'RETIRADO' WHERE id_estudiante = ?`).run(mat.id_estudiante);
            }
        }

        // Update section if provided and different
        if (data.id_seccion) {
            db.prepare('UPDATE matriculas SET id_seccion = ? WHERE id_matricula = ?').run(data.id_seccion, params.id);
        }

        const updated = db.prepare(`
            SELECT m.*, e.codigo_estudiante, p.nombres, p.apellidos, s.codigo as seccion_codigo
            FROM matriculas m
            INNER JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            WHERE m.id_matricula = ?
        `).get(params.id);

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Error updating matricula:', error);
        return NextResponse.json({ error: 'Error al actualizar matrícula' }, { status: 500 });
    }
}

// DELETE matricula
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const existing = db.prepare('SELECT * FROM matriculas WHERE id_matricula = ?').get(params.id);

        if (!existing) {
            return NextResponse.json({ error: 'Matrícula no encontrada' }, { status: 404 });
        }

        db.prepare('DELETE FROM matriculas WHERE id_matricula = ?').run(params.id);

        return NextResponse.json({ message: 'Matrícula eliminada correctamente' });
    } catch (error) {
        console.error('Error deleting matricula:', error);
        return NextResponse.json({ error: 'Error al eliminar matrícula' }, { status: 500 });
    }
}
