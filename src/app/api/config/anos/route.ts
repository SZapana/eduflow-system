import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

export async function GET() {
    const db = getDatabase();
    const anos = db.prepare('SELECT * FROM anos_escolares ORDER BY nombre DESC').all();
    return NextResponse.json(anos);
}

export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // If new year is EN_CURSO, close others
        // For simplicity, new year is created as EN_CURSO and others closed? Or explicit management?
        // Let's assume creating a new year might auto-close previous if logic dictates, but for flexibility let's just create it.
        // Actually, usually you want only one active year.

        const id = generateId('ANO');

        // Transaction to ensure only one active year if new one is active? 
        // Simplified: Just create. status EN_CURSO.

        // Close others
        db.prepare("UPDATE anos_escolares SET estado = 'FINALIZADO' WHERE estado = 'EN_CURSO'").run();

        db.prepare(`
      INSERT INTO anos_escolares (id_ano_escolar, nombre, fecha_inicio, fecha_fin, estado)
      VALUES (?, ?, ?, ?, 'EN_CURSO')
    `).run(id, data.nombre, data.fecha_inicio, data.fecha_fin);

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Error creating year' }, { status: 500 });
    }
}
