import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET grados for a curso
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const cursoGrados = db.prepare(`
      SELECT 
        cg.*,
        g.nombre as grado_nombre,
        n.nombre as nivel_nombre
      FROM curso_grado cg
      JOIN grados g ON cg.id_grado = g.id_grado
      JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
      WHERE cg.id_curso = ?
      ORDER BY n.orden, g.orden
    `).all(params.id);

        return NextResponse.json(cursoGrados);
    } catch (error) {
        console.error('Error fetching curso grados:', error);
        return NextResponse.json(
            { error: 'Error al obtener grados del curso' },
            { status: 500 }
        );
    }
}

// PUT update grados for a curso (replace all)
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { grados } = await request.json();
        const db = getDatabase();

        // Delete existing associations
        db.prepare('DELETE FROM curso_grado WHERE id_curso = ?').run(params.id);

        // Insert new associations
        const insertStmt = db.prepare(`
      INSERT INTO curso_grado (id_curso_grado, id_curso, id_grado)
      VALUES (?, ?, ?)
    `);

        for (const gradoId of grados) {
            const id = generateId('CG');
            insertStmt.run(id, params.id, gradoId);
        }

        // Fetch updated list
        const cursoGrados = db.prepare(`
      SELECT 
        cg.*,
        g.nombre as grado_nombre,
        n.nombre as nivel_nombre
      FROM curso_grado cg
      JOIN grados g ON cg.id_grado = g.id_grado
      JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
      WHERE cg.id_curso = ?
      ORDER BY n.orden, g.orden
    `).all(params.id);

        return NextResponse.json(cursoGrados);
    } catch (error) {
        console.error('Error updating curso grados:', error);
        return NextResponse.json(
            { error: 'Error al actualizar grados del curso' },
            { status: 500 }
        );
    }
}
