import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const result = db.prepare(`
            SELECT 
                SUM(CASE WHEN estado = 'PRESENTE' THEN 1 ELSE 0 END) as presentes,
                SUM(CASE WHEN estado = 'TARDANZA' THEN 1 ELSE 0 END) as tardanzas,
                SUM(CASE WHEN estado = 'FALTA' THEN 1 ELSE 0 END) as faltas,
                COUNT(*) as total
            FROM asistencia
            WHERE id_estudiante = ?
        `).get(params.id) as { presentes: number; tardanzas: number; faltas: number; total: number } | undefined;

        return NextResponse.json(result || { presentes: 0, tardanzas: 0, faltas: 0, total: 0 });
    } catch (error) {
        console.error('Error fetching asistencia resumen:', error);
        return NextResponse.json(
            { presentes: 0, tardanzas: 0, faltas: 0, total: 0 },
            { status: 200 }
        );
    }
}

