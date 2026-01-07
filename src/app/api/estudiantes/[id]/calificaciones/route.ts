import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const calificaciones = db.prepare(`
            SELECT 
                c.valor,
                e.nombre_evaluacion,
                e.fecha_evaluacion,
                p.nombre as periodo_nombre
            FROM calificaciones c
            JOIN evaluaciones e ON c.id_evaluacion = e.id_evaluacion
            JOIN periodos_academicos p ON e.id_periodo = p.id_periodo
            WHERE c.id_estudiante = ?
            ORDER BY e.fecha_evaluacion DESC
        `).all(params.id);

        // Stats
        let promedio = 0;
        if (calificaciones.length > 0) {
            const sum = calificaciones.reduce((acc: number, curr: any) => acc + curr.valor, 0);
            promedio = parseFloat((sum / calificaciones.length).toFixed(2));
        }

        return NextResponse.json({
            calificaciones,
            estadisticas: {
                total: calificaciones.length,
                promedio_general: promedio
            }
        });

    } catch (error) {
        console.error('Error fetching calificaciones:', error);
        return NextResponse.json(
            { error: 'Error al obtener calificaciones' },
            { status: 500 }
        );
    }
}
