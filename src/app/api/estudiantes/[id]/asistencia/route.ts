import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET asistencia del estudiante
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

        // Obtener parámetros de fecha si existen
        const { searchParams } = new URL(request.url);
        const fechaInicio = searchParams.get('fecha_inicio');
        const fechaFin = searchParams.get('fecha_fin');

        // Query base
        let query = `
            SELECT 
                a.id_asistencia,
                a.fecha,
                a.estado,
                dh.id_detalle_horario,
                ds.nombre as dia_nombre,
                ha.hora_inicio,
                ha.hora_fin,
                ha.numero_hora,
                c.nombre as curso_nombre,
                p.nombres as docente_nombres,
                p.apellidos as docente_apellidos
            FROM asistencia a
            INNER JOIN detalle_horario dh ON a.id_detalle_horario = dh.id_detalle_horario
            INNER JOIN dias_semana ds ON dh.id_dia = ds.id_dia
            INNER JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            INNER JOIN docentes doc ON dh.id_docente = doc.id_docente
            INNER JOIN personas p ON doc.id_persona = p.id_persona
            WHERE a.id_estudiante = ?
        `;

        const queryParams: (string | null)[] = [id];

        if (fechaInicio) {
            query += ' AND a.fecha >= ?';
            queryParams.push(fechaInicio);
        }
        if (fechaFin) {
            query += ' AND a.fecha <= ?';
            queryParams.push(fechaFin);
        }

        query += ' ORDER BY a.fecha DESC, ha.numero_hora';

        const asistencia = db.prepare(query).all(...queryParams);

        // Calcular estadísticas
        const total = asistencia.length;
        const presente = (asistencia as { estado: string }[]).filter(a => a.estado === 'PRESENTE').length;
        const tardanza = (asistencia as { estado: string }[]).filter(a => a.estado === 'TARDANZA').length;
        const falta = (asistencia as { estado: string }[]).filter(a => a.estado === 'FALTA').length;
        const justificado = (asistencia as { estado: string }[]).filter(a => a.estado === 'JUSTIFICADO').length;

        const porcentajeAsistencia = total > 0
            ? Math.round(((presente + tardanza + justificado) / total) * 10000) / 100
            : 100;

        // Agrupar por fecha
        const porFecha: Record<string, unknown[]> = {};
        (asistencia as { fecha: string }[]).forEach(a => {
            if (!porFecha[a.fecha]) {
                porFecha[a.fecha] = [];
            }
            porFecha[a.fecha].push(a);
        });

        // Agrupar por curso
        const porCurso: Record<string, { total: number; presente: number; tardanza: number; falta: number; justificado: number }> = {};
        (asistencia as { curso_nombre: string; estado: string }[]).forEach(a => {
            if (!porCurso[a.curso_nombre]) {
                porCurso[a.curso_nombre] = { total: 0, presente: 0, tardanza: 0, falta: 0, justificado: 0 };
            }
            porCurso[a.curso_nombre].total++;
            if (a.estado === 'PRESENTE') porCurso[a.curso_nombre].presente++;
            else if (a.estado === 'TARDANZA') porCurso[a.curso_nombre].tardanza++;
            else if (a.estado === 'FALTA') porCurso[a.curso_nombre].falta++;
            else if (a.estado === 'JUSTIFICADO') porCurso[a.curso_nombre].justificado++;
        });

        return NextResponse.json({
            asistencia,
            estadisticas: {
                total,
                presente,
                tardanza,
                falta,
                justificado,
                porcentaje_asistencia: porcentajeAsistencia,
                por_curso: porCurso
            },
            agrupado: {
                por_fecha: porFecha,
                total_dias: Object.keys(porFecha).length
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
