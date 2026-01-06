import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all años escolares
export async function GET() {
    try {
        const db = getDatabase();
        const anos = db.prepare('SELECT * FROM anos_escolares ORDER BY nombre DESC').all();

        return NextResponse.json(anos);
    } catch (error) {
        console.error('Error fetching años:', error);
        return NextResponse.json(
            { error: 'Error al obtener años escolares' },
            { status: 500 }
        );
    }
}
// POST create new año escolar
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();
        const id = generateId('ANO');

        // Close others if we implement single active year logic, or just create
        db.prepare("UPDATE anos_escolares SET estado = 'FINALIZADO' WHERE estado = 'EN_CURSO'").run();

        db.prepare(`
          INSERT INTO anos_escolares (id_ano_escolar, nombre, fecha_inicio, fecha_fin, estado)
          VALUES (?, ?, ?, ?, 'EN_CURSO')
        `).run(id, data.nombre, data.fecha_inicio, data.fecha_fin);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error creating año:', error);
        return NextResponse.json(
            { error: 'Error al crear año escolar' },
            { status: 500 }
        );
    }
}
