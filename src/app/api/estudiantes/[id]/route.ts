import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET estudiante by ID
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const estudiante = db.prepare(`
      SELECT 
        e.*,
        p.nombres,
        p.apellidos,
        p.numero_documento,
        p.tipo_documento,
        p.email,
        p.telefono,
        p.genero,
        p.fecha_nacimiento,
        p.direccion,
        pa_res.nombre as pais_residencia,
        pa_ori.nombre as pais_origen
      FROM estudiantes e
      JOIN personas p ON e.id_persona = p.id_persona
      LEFT JOIN paises pa_res ON p.id_pais = pa_res.id_pais
      LEFT JOIN paises pa_ori ON e.id_pais_origen = pa_ori.id_pais
      WHERE e.id_estudiante = ?
    `).get(params.id);

        if (!estudiante) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        return NextResponse.json(estudiante);
    } catch (error) {
        console.error('Error fetching estudiante:', error);
        return NextResponse.json(
            { error: 'Error al obtener estudiante' },
            { status: 500 }
        );
    }
}

// PUT update estudiante
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Get existing estudiante with persona
        const existing = db.prepare(`
      SELECT e.id_estudiante, e.id_persona 
      FROM estudiantes e 
      WHERE e.id_estudiante = ?
    `).get(params.id) as { id_estudiante: string; id_persona: string } | undefined;

        if (!existing) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        // Check for duplicate document (excluding current persona)
        const duplicate = db.prepare(`
      SELECT id_persona FROM personas 
      WHERE tipo_documento = ? AND numero_documento = ? AND id_persona != ?
    `).get(data.tipo_documento, data.numero_documento, existing.id_persona);

        if (duplicate) {
            return NextResponse.json(
                { error: 'Ya existe una persona con ese tipo y número de documento' },
                { status: 400 }
            );
        }

        // Check for duplicate student code (excluding current student)
        const duplicateCode = db.prepare(`
      SELECT id_estudiante FROM estudiantes 
      WHERE codigo_estudiante = ? AND id_estudiante != ?
    `).get(data.codigo_estudiante, params.id);

        if (duplicateCode) {
            return NextResponse.json(
                { error: 'Ya existe un estudiante con ese código' },
                { status: 400 }
            );
        }

        // Update persona
        db.prepare(`
      UPDATE personas SET
        tipo_documento = ?,
        numero_documento = ?,
        apellidos = ?,
        nombres = ?,
        fecha_nacimiento = ?,
        genero = ?,
        telefono = ?,
        email = ?,
        direccion = ?
      WHERE id_persona = ?
    `).run(
            data.tipo_documento || 'DNI',
            data.numero_documento,
            data.apellidos,
            data.nombres,
            data.fecha_nacimiento || null,
            data.genero || null,
            data.telefono || null,
            data.email || null,
            data.direccion || null,
            existing.id_persona
        );

        // Update estudiante
        db.prepare(`
      UPDATE estudiantes SET
        codigo_estudiante = ?,
        fecha_ingreso = ?,
        es_internacional = ?,
        id_pais_origen = ?
      WHERE id_estudiante = ?
    `).run(
            data.codigo_estudiante,
            data.fecha_ingreso,
            data.es_internacional ? 1 : 0,
            data.id_pais_origen || null,
            params.id
        );

        const updated = db.prepare(`
      SELECT e.*, p.nombres, p.apellidos, p.numero_documento
      FROM estudiantes e
      JOIN personas p ON e.id_persona = p.id_persona
      WHERE e.id_estudiante = ?
    `).get(params.id);

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Error updating estudiante:', error);
        return NextResponse.json(
            { error: 'Error al actualizar estudiante' },
            { status: 500 }
        );
    }
}

// DELETE estudiante
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // Get estudiante with persona
        const existing = db.prepare(`
      SELECT e.id_estudiante, e.id_persona 
      FROM estudiantes e 
      WHERE e.id_estudiante = ?
    `).get(params.id) as { id_estudiante: string; id_persona: string } | undefined;

        if (!existing) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        // Delete related records first (cascading manually for SQLite)
        db.prepare('DELETE FROM calificaciones WHERE id_estudiante = ?').run(params.id);
        db.prepare('DELETE FROM asistencia WHERE id_estudiante = ?').run(params.id);
        db.prepare('DELETE FROM obligaciones_pago WHERE id_estudiante = ?').run(params.id);
        db.prepare('DELETE FROM matriculas WHERE id_estudiante = ?').run(params.id);
        db.prepare('DELETE FROM estudiante_apoderado WHERE id_estudiante = ?').run(params.id);

        // Delete estudiante
        db.prepare('DELETE FROM estudiantes WHERE id_estudiante = ?').run(params.id);

        // Delete persona (only if not linked to other roles)
        const linkedDocente = db.prepare('SELECT id_docente FROM docentes WHERE id_persona = ?').get(existing.id_persona);
        const linkedApoderado = db.prepare('SELECT id_apoderado FROM apoderados WHERE id_persona = ?').get(existing.id_persona);
        const linkedUsuario = db.prepare('SELECT id_usuario FROM usuarios WHERE id_persona = ?').get(existing.id_persona);

        if (!linkedDocente && !linkedApoderado && !linkedUsuario) {
            db.prepare('DELETE FROM personas WHERE id_persona = ?').run(existing.id_persona);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting estudiante:', error);
        return NextResponse.json(
            { error: 'Error al eliminar estudiante' },
            { status: 500 }
        );
    }
}
