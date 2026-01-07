import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET single docente
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const docente = db.prepare(`
      SELECT 
        d.*,
        p.dni,
        p.tipo_documento,
        p.numero_documento,
        p.nombres,
        p.apellidos,
        p.fecha_nacimiento,
        p.genero,
        p.email,
        p.telefono,
        p.direccion,
        p.fecha_registro,
        p.id_pais,
        pa.nombre as pais_nombre,
        pa.nacionalidad
      FROM docentes d
      JOIN personas p ON d.id_persona = p.id_persona
      LEFT JOIN paises pa ON p.id_pais = pa.id_pais
      WHERE d.id_docente = ?
    `).get(params.id);

        if (!docente) {
            return NextResponse.json(
                { error: 'Docente no encontrado' },
                { status: 404 }
            );
        }

        return NextResponse.json(docente);
    } catch (error) {
        console.error('Error fetching docente:', error);
        return NextResponse.json(
            { error: 'Error al obtener docente' },
            { status: 500 }
        );
    }
}

// PUT update docente
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const data = await request.json();
        const db = getDatabase();

        const docente = db.prepare('SELECT id_persona FROM docentes WHERE id_docente = ?').get(params.id) as { id_persona: string } | undefined;

        if (!docente) {
            return NextResponse.json(
                { error: 'Docente no encontrado' },
                { status: 404 }
            );
        }

        const trans = db.transaction(() => {
            // Update Persona
            db.prepare(`
        UPDATE personas SET
          tipo_documento = ?,
          numero_documento = ?,
          nombres = ?,
          apellidos = ?,
          fecha_nacimiento = ?,
          genero = ?,
          email = ?,
          telefono = ?,
          direccion = ?,
          id_pais = ?
        WHERE id_persona = ?
      `).run(
                data.tipo_documento,
                data.numero_documento,
                data.nombres,
                data.apellidos,
                data.fecha_nacimiento || null,
                data.genero || null,
                data.email || null,
                data.telefono || null,
                data.direccion || null,
                data.id_pais,
                docente.id_persona
            );

            // Update Docente
            db.prepare(`
        UPDATE docentes SET
          codigo_docente = ?,
          especialidad = ?
        WHERE id_docente = ?
      `).run(
                data.codigo_docente,
                data.especialidad || null,
                params.id
            );
        });

        trans();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating docente:', error);
        return NextResponse.json(
            { error: 'Error al actualizar docente' },
            { status: 500 }
        );
    }
}

// DELETE docente
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // Check if exists
        const docente = db.prepare('SELECT id_docente FROM docentes WHERE id_docente = ?').get(params.id);
        if (!docente) {
            return NextResponse.json(
                { error: 'Docente no encontrado' },
                { status: 404 }
            );
        }

        // Soft delete (change status to INACTIVO) or Physical delete?
        // User asked for "eliminar", but usually we check for dependencies.
        // Let's first try physical delete, if it fails due to FK, we catch it.
        // Actually, soft delete is safer for "estado".
        // The frontend filter logic `filter(d => d.estado === 'ACTIVO')` implies soft delete support.
        // But the delete button usually implies removal or soft delete.
        // Let's implement Soft Delete by default to 'INACTIVO'.

        /*
          WAIT: If I just set to INACTIVO, the unique constraints (CLI unique index) might still block new inserts if they are not partial indexes.
          But personas.numero_documento is unique.
          If I set docente.estado = 'ELIMINADO', it's still in the DB.
          
          Let's try to truly DELETE if there are no heavy dependencies (like historical matriculas).
          If dependencies exist, we should probably toggle state.
          
          However, looking at the seed script, we have Foreign Keys ON.
          safe approach: Try DELETE. If error (constraint), return error telling user they cannot delete because it has records.
          BUT, user might prefer soft delete.
          Let's standard: Toggle state to 'INACTIVO' if currently 'ACTIVO'?
          Or just DELETE.
          
          Let's look at frontend:
          `filteredDocentes.filter(d => ...)`
          
          If I look at `src/app/dashboard/docentes/page.tsx`, it has a filter for state.
          
          Let's try Physical DELETE first as it cleans up test data best.
        */

        // Deleting from 'docentes' only. 'personas' remains?
        // If we delete 'docente', the person might still be an 'apoderado' or 'usuario'.
        // So we only delete from 'docentes'.

        try {
            db.prepare('DELETE FROM docentes WHERE id_docente = ?').run(params.id);
            return NextResponse.json({ success: true });
        } catch (e: any) {
            if (e.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
                // Return error
                return NextResponse.json(
                    { error: 'No se puede eliminar el docente porque tiene registros asociados (cursos, horarios, etc.). Pruebe cambiar su estado a INACTIVO.' },
                    { status: 400 }
                );
            }
            throw e;
        }

    } catch (error) {
        console.error('Error deleting docente:', error);
        return NextResponse.json(
            { error: 'Error al eliminar docente' },
            { status: 500 }
        );
    }
}
