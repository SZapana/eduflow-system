import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all cursos
export async function GET() {
    try {
        const db = getDatabase();
        const cursos = db.prepare(`
      SELECT c.*, a.nombre as area_nombre
      FROM cursos c
      LEFT JOIN areas_curriculares a ON c.id_area = a.id_area
      ORDER BY a.nombre, c.nombre
    `).all();

        return NextResponse.json(cursos);
    } catch (error) {
        console.error('Error fetching cursos:', error);
        return NextResponse.json(
            { error: 'Error al obtener cursos' },
            { status: 500 }
        );
    }
}

// POST create new curso
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for duplicate nombre
        const existing = db.prepare(`
      SELECT id_curso FROM cursos WHERE nombre = ?
    `).get(data.nombre);

        if (existing) {
            return NextResponse.json(
                { error: 'Ya existe un curso con ese nombre' },
                { status: 400 }
            );
        }

        const id = generateId('CUR');

        db.prepare(`
      INSERT INTO cursos (id_curso, id_area, nombre, horas_semanales)
      VALUES (?, ?, ?, ?)
    `).run(id, data.id_area, data.nombre, data.horas_semanales || 2);

        const curso = db.prepare(`
      SELECT c.*, a.nombre as area_nombre
      FROM cursos c
      LEFT JOIN areas_curriculares a ON c.id_area = a.id_area
      WHERE c.id_curso = ?
    `).get(id);

        return NextResponse.json(curso, { status: 201 });
    } catch (error) {
        console.error('Error creating curso:', error);
        return NextResponse.json(
            { error: 'Error al crear curso' },
            { status: 500 }
        );
    }
}
