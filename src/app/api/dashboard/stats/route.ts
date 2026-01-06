import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    try {
        const db = getDatabase();

        const estudiantes = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE estado = ?').get('MATRICULADO') as { count: number };
        const docentes = db.prepare('SELECT COUNT(*) as count FROM docentes WHERE estado = ?').get('ACTIVO') as { count: number };
        const cursos = db.prepare('SELECT COUNT(*) as count FROM cursos').get() as { count: number };
        const pagos_pendientes = db.prepare('SELECT COUNT(*) as count FROM obligaciones_pago WHERE estado = ?').get('PENDIENTE') as { count: number };

        return NextResponse.json({
            estudiantes: estudiantes?.count || 0,
            docentes: docentes?.count || 0,
            cursos: cursos?.count || 0,
            pagos_pendientes: pagos_pendientes?.count || 0
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json({
            estudiantes: 0,
            docentes: 0,
            cursos: 0,
            pagos_pendientes: 0
        });
    }
}
