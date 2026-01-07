import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const asistencia = db.prepare(`
            SELECT 
                a.fecha,
                a.estado,
                c.nombre as curso_nombre,
                h.hora_inicio
            FROM asistencia a
            JOIN detalle_horario dh ON a.id_detalle_horario = dh.id_detalle_horario
            JOIN cursos c ON dh.id_curso = c.id_curso
            JOIN horas_academicas h ON dh.id_hora = h.id_hora
            WHERE a.id_estudiante = ?
            ORDER BY a.fecha DESC
        `).all(params.id);

        // Stats
        const total = asistencia.length;
        const presente = asistencia.filter((a: any) => a.estado === 'PRESENTE').length;
        const tardanza = asistencia.filter((a: any) => a.estado === 'TARDANZA').length;
        const falta = asistencia.filter((a: any) => a.estado === 'FALTA').length;
        const justificado = asistencia.filter((a: any) => a.estado === 'JUSTIFICADO').length;

        const porcentaje = total > 0
            ? Math.round(((presente + tardanza) / total) * 100)
            : 100;

        return NextResponse.json({
            asistencia,
            estadisticas: {
                total,
                presente,
                tardanza,
                falta,
                justificado,
                porcentaje_asistencia: porcentaje
            }
        });

    } catch (error) {
        console.error('Error fetching asistencia:', error);
        return NextResponse.json(
            { error: 'Error al obtener asistencia' },
            { status: 500 }
        );
    }
}
