import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all areas
export async function GET() {
    try {
        const db = getDatabase();
        const areas = db.prepare(`
      SELECT a.*, 
        (SELECT COUNT(*) FROM cursos c WHERE c.id_area = a.id_area) as cursos_count
      FROM areas_curriculares a
      ORDER BY a.nombre
    `).all();

        return NextResponse.json(areas);
    } catch (error) {
        console.error('Error fetching areas:', error);
        return NextResponse.json(
            { error: 'Error al obtener áreas' },
            { status: 500 }
        );
    }
}

// POST create new area
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for duplicate
        const existing = db.prepare(`
      SELECT id_area FROM areas_curriculares WHERE nombre = ?
    `).get(data.nombre);

        if (existing) {
            return NextResponse.json(
                { error: 'Ya existe un área con ese nombre' },
                { status: 400 }
            );
        }

        const id = generateId('ARE');

        db.prepare(`
      INSERT INTO areas_curriculares (id_area, nombre)
      VALUES (?, ?)
    `).run(id, data.nombre);

        const area = db.prepare('SELECT * FROM areas_curriculares WHERE id_area = ?').get(id);

        return NextResponse.json(area, { status: 201 });
    } catch (error) {
        console.error('Error creating area:', error);
        return NextResponse.json(
            { error: 'Error al crear área' },
            { status: 500 }
        );
    }
}
