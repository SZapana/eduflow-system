import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET persona by ID
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const persona = db.prepare(`
      SELECT p.*, pa.nombre as pais_nombre 
      FROM personas p 
      LEFT JOIN paises pa ON p.id_pais = pa.id_pais
      WHERE p.id_persona = ?
    `).get(params.id);

        if (!persona) {
            return NextResponse.json(
                { error: 'Persona no encontrada' },
                { status: 404 }
            );
        }

        return NextResponse.json(persona);
    } catch (error) {
        console.error('Error fetching persona:', error);
        return NextResponse.json(
            { error: 'Error al obtener persona' },
            { status: 500 }
        );
    }
}

// PUT update persona
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check if persona exists
        const existing = db.prepare('SELECT id_persona FROM personas WHERE id_persona = ?').get(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: 'Persona no encontrada' },
                { status: 404 }
            );
        }

        // Check for duplicate document number (excluding current record)
        const duplicate = db.prepare(`
      SELECT id_persona FROM personas 
      WHERE tipo_documento = ? AND numero_documento = ? AND id_persona != ?
    `).get(data.tipo_documento, data.numero_documento, params.id);

        if (duplicate) {
            return NextResponse.json(
                { error: 'Ya existe una persona con ese tipo y número de documento' },
                { status: 400 }
            );
        }

        db.prepare(`
      UPDATE personas SET
        dni = ?,
        tipo_documento = ?,
        numero_documento = ?,
        id_pais = ?,
        apellidos = ?,
        nombres = ?,
        fecha_nacimiento = ?,
        genero = ?,
        telefono = ?,
        email = ?,
        direccion = ?
      WHERE id_persona = ?
    `).run(
            data.dni || null,
            data.tipo_documento || 'DNI',
            data.numero_documento,
            data.id_pais || 'PAIS-0001',
            data.apellidos,
            data.nombres,
            data.fecha_nacimiento || null,
            data.genero || null,
            data.telefono || null,
            data.email || null,
            data.direccion || null,
            params.id
        );

        const updated = db.prepare(`
      SELECT p.*, pa.nombre as pais_nombre 
      FROM personas p 
      LEFT JOIN paises pa ON p.id_pais = pa.id_pais
      WHERE p.id_persona = ?
    `).get(params.id);

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Error updating persona:', error);
        return NextResponse.json(
            { error: 'Error al actualizar persona' },
            { status: 500 }
        );
    }
}

// DELETE persona
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // Check if persona exists
        const existing = db.prepare('SELECT id_persona FROM personas WHERE id_persona = ?').get(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: 'Persona no encontrada' },
                { status: 404 }
            );
        }

        // Check if persona is linked to estudiante, docente, or apoderado
        const linkedEstudiante = db.prepare('SELECT id_estudiante FROM estudiantes WHERE id_persona = ?').get(params.id);
        const linkedDocente = db.prepare('SELECT id_docente FROM docentes WHERE id_persona = ?').get(params.id);
        const linkedApoderado = db.prepare('SELECT id_apoderado FROM apoderados WHERE id_persona = ?').get(params.id);
        const linkedUsuario = db.prepare('SELECT id_usuario FROM usuarios WHERE id_persona = ?').get(params.id);

        if (linkedEstudiante || linkedDocente || linkedApoderado || linkedUsuario) {
            return NextResponse.json(
                { error: 'No se puede eliminar: la persona está vinculada a un estudiante, docente, apoderado o usuario' },
                { status: 400 }
            );
        }

        // Safe to delete
        db.prepare('DELETE FROM personas WHERE id_persona = ?').run(params.id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting persona:', error);
        return NextResponse.json(
            { error: 'Error al eliminar persona' },
            { status: 500 }
        );
    }
}
