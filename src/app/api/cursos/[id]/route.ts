import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET curso by ID
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const curso = db.prepare(`
      SELECT c.*, a.nombre as area_nombre
      FROM cursos c
      LEFT JOIN areas_curriculares a ON c.id_area = a.id_area
      WHERE c.id_curso = ?
    `).get(params.id);

        if (!curso) {
            return NextResponse.json(
                { error: 'Curso no encontrado' },
                { status: 404 }
            );
        }

        return NextResponse.json(curso);
    } catch (error) {
        console.error('Error fetching curso:', error);
        return NextResponse.json(
            { error: 'Error al obtener curso' },
            { status: 500 }
        );
    }
}

// PUT update curso
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const data = await request.json();
        const db = getDatabase();

        const existing = db.prepare('SELECT id_curso FROM cursos WHERE id_curso = ?').get(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: 'Curso no encontrado' },
                { status: 404 }
            );
        }

        // Check for duplicate name (excluding current)
        const duplicate = db.prepare(`
      SELECT id_curso FROM cursos WHERE nombre = ? AND id_curso != ?
    `).get(data.nombre, params.id);

        if (duplicate) {
            return NextResponse.json(
                { error: 'Ya existe un curso con ese nombre' },
                { status: 400 }
            );
        }

        db.prepare(`
      UPDATE cursos SET
        id_area = ?,
        nombre = ?,
        horas_semanales = ?
      WHERE id_curso = ?
    `).run(data.id_area, data.nombre, data.horas_semanales || 2, params.id);

        const updated = db.prepare(`
      SELECT c.*, a.nombre as area_nombre
      FROM cursos c
      LEFT JOIN areas_curriculares a ON c.id_area = a.id_area
      WHERE c.id_curso = ?
    `).get(params.id);

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Error updating curso:', error);
        return NextResponse.json(
            { error: 'Error al actualizar curso' },
            { status: 500 }
        );
    }
}

// DELETE curso
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const existing = db.prepare('SELECT id_curso FROM cursos WHERE id_curso = ?').get(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: 'Curso no encontrado' },
                { status: 404 }
            );
        }

        // Check if used in horarios
        const usedInHorario = db.prepare('SELECT id_detalle_horario FROM detalle_horario WHERE id_curso = ?').get(params.id);
        if (usedInHorario) {
            return NextResponse.json(
                { error: 'No se puede eliminar: el curso está asignado en horarios' },
                { status: 400 }
            );
        }

        // Delete curso_grado associations
        db.prepare('DELETE FROM curso_grado WHERE id_curso = ?').run(params.id);

        // Delete curso
        db.prepare('DELETE FROM cursos WHERE id_curso = ?').run(params.id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting curso:', error);
        return NextResponse.json(
            { error: 'Error al eliminar curso' },
            { status: 500 }
        );
    }
}
