import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET calificaciones del estudiante
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const { id } = params;

        // Verificar que el estudiante existe
        const estudiante = db.prepare('SELECT id_estudiante FROM estudiantes WHERE id_estudiante = ?').get(id);
        if (!estudiante) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        // Obtener calificaciones con información completa
        const calificaciones = db.prepare(`
            SELECT 
                c.id_calificacion,
                c.valor,
                c.fecha_calificacion,
                e.id_evaluacion,
                e.nombre_evaluacion,
                e.fecha_evaluacion,
                e.peso,
                p.id_periodo,
                p.nombre as periodo_nombre,
                p.numero_periodo,
                p.fecha_inicio as periodo_inicio,
                p.fecha_fin as periodo_fin,
                ae.id_ano_escolar,
                ae.nombre as ano_escolar_nombre
            FROM calificaciones c
            INNER JOIN evaluaciones e ON c.id_evaluacion = e.id_evaluacion
            INNER JOIN periodos_academicos p ON e.id_periodo = p.id_periodo
            INNER JOIN anos_escolares ae ON p.id_ano_escolar = ae.id_ano_escolar
            WHERE c.id_estudiante = ?
            ORDER BY ae.nombre DESC, p.numero_periodo DESC, e.fecha_evaluacion DESC
        `).all(id);

        // Calcular estadísticas
        const totalCalificaciones = calificaciones.length;
        const promedio = totalCalificaciones > 0
            ? (calificaciones as { valor: number }[]).reduce((sum, c) => sum + c.valor, 0) / totalCalificaciones
            : 0;

        // Agrupar por período
        const porPeriodo: Record<string, { calificaciones: unknown[], promedio: number }> = {};
        (calificaciones as { periodo_nombre: string; valor: number }[]).forEach(c => {
            if (!porPeriodo[c.periodo_nombre]) {
                porPeriodo[c.periodo_nombre] = { calificaciones: [], promedio: 0 };
            }
            porPeriodo[c.periodo_nombre].calificaciones.push(c);
        });

        // Calcular promedio por período
        Object.keys(porPeriodo).forEach(periodo => {
            const cals = porPeriodo[periodo].calificaciones as { valor: number }[];
            porPeriodo[periodo].promedio = cals.reduce((sum, c) => sum + c.valor, 0) / cals.length;
        });

        return NextResponse.json({
            calificaciones,
            estadisticas: {
                total: totalCalificaciones,
                promedio_general: Math.round(promedio * 100) / 100,
                por_periodo: porPeriodo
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
