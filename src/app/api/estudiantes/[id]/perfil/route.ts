import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET complete student profile with all related data
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const estudianteId = params.id;

        // 1. Datos básicos del estudiante
        const estudiante = db.prepare(`
            SELECT 
                e.*,
                p.*,
                pres.nombre as pais_residencia,
                pres.nacionalidad as nacionalidad_residencia,
                porig.nombre as pais_origen_nombre,
                porig.nacionalidad as nacionalidad_origen
            FROM estudiantes e
            INNER JOIN personas p ON e.id_persona = p.id_persona
            LEFT JOIN paises pres ON p.id_pais = pres.id_pais
            LEFT JOIN paises porig ON e.id_pais_origen = porig.id_pais
            WHERE e.id_estudiante = ?
        `).get(estudianteId);

        if (!estudiante) {
            return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 });
        }

        // 2. Matrícula actual
        const matricula = db.prepare(`
            SELECT 
                m.*,
                s.codigo as seccion_codigo,
                s.capacidad_maxima,
                g.id_grado,
                g.nombre as grado_nombre,
                n.nombre as nivel_nombre,
                ae.nombre as ano_escolar,
                ae.estado as ano_estado
            FROM matriculas m
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            INNER JOIN grados g ON s.id_grado = g.id_grado
            INNER JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA'
            ORDER BY m.fecha_matricula DESC
            LIMIT 1
        `).get(estudianteId);

        // 3. Apoderados
        const apoderados = db.prepare(`
            SELECT 
                a.*,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.telefono,
                p.email,
                p.direccion,
                ea.es_principal
            FROM estudiante_apoderado ea
            INNER JOIN apoderados a ON ea.id_apoderado = a.id_apoderado
            INNER JOIN personas p ON a.id_persona = p.id_persona
            WHERE ea.id_estudiante = ?
            ORDER BY ea.es_principal DESC
        `).all(estudianteId);

        // 4. Docentes (del horario actual)
        const docentes = db.prepare(`
            SELECT DISTINCT
                d.id_docente,
                d.especialidad,
                p.nombres,
                p.apellidos,
                c.nombre as curso_nombre
            FROM detalle_horario dh
            INNER JOIN horarios_base hb ON dh.id_horario_base = hb.id_horario_base
            INNER JOIN secciones s ON hb.id_seccion = s.id_seccion
            INNER JOIN matriculas m ON m.id_seccion = s.id_seccion
            INNER JOIN docentes d ON dh.id_docente = d.id_docente
            INNER JOIN personas p ON d.id_persona = p.id_persona
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA'
        `).all(estudianteId);

        // 5. Calificaciones con estadísticas
        const calificaciones = db.prepare(`
            SELECT 
                c.valor,
                e.nombre_evaluacion,
                pa.nombre as periodo_nombre,
                pa.numero_periodo,
                e.fecha_evaluacion,
                e.peso
            FROM calificaciones c
            INNER JOIN evaluaciones e ON c.id_evaluacion = e.id_evaluacion
            INNER JOIN periodos_academicos pa ON e.id_periodo = pa.id_periodo
            WHERE c.id_estudiante = ?
            ORDER BY pa.numero_periodo, e.fecha_evaluacion
        `).all(estudianteId) as { valor: number; nombre_evaluacion: string; periodo_nombre: string; numero_periodo: number; fecha_evaluacion: string; peso: number }[];

        const promedioGeneral = calificaciones.length > 0
            ? calificaciones.reduce((sum, c) => sum + c.valor, 0) / calificaciones.length
            : 0;

        const calificacionesPorPeriodo: Record<string, { nombre: string; calificaciones: typeof calificaciones; promedio: number }> = {};
        for (const cal of calificaciones) {
            if (!calificacionesPorPeriodo[cal.periodo_nombre]) {
                calificacionesPorPeriodo[cal.periodo_nombre] = {
                    nombre: cal.periodo_nombre,
                    calificaciones: [],
                    promedio: 0
                };
            }
            calificacionesPorPeriodo[cal.periodo_nombre].calificaciones.push(cal);
        }
        // Calcular promedio por periodo
        for (const periodo of Object.values(calificacionesPorPeriodo)) {
            periodo.promedio = periodo.calificaciones.reduce((sum, c) => sum + c.valor, 0) / periodo.calificaciones.length;
        }

        // 6. Asistencia con estadísticas
        const asistenciaStats = db.prepare(`
            SELECT 
                estado,
                COUNT(*) as total
            FROM asistencia
            WHERE id_estudiante = ?
            GROUP BY estado
        `).all(estudianteId) as { estado: string; total: number }[];

        const totalAsistencia = asistenciaStats.reduce((sum, a) => sum + a.total, 0);
        const presente = asistenciaStats.find(a => a.estado === 'PRESENTE')?.total || 0;
        const tardanza = asistenciaStats.find(a => a.estado === 'TARDANZA')?.total || 0;
        const falta = asistenciaStats.find(a => a.estado === 'FALTA')?.total || 0;
        const justificado = asistenciaStats.find(a => a.estado === 'JUSTIFICADO')?.total || 0;

        const ultimasAsistencias = db.prepare(`
            SELECT 
                a.fecha,
                a.estado,
                c.nombre as curso_nombre,
                ha.hora_inicio,
                d.nombre as dia_nombre
            FROM asistencia a
            INNER JOIN detalle_horario dh ON a.id_detalle_horario = dh.id_detalle_horario
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            INNER JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
            INNER JOIN dias_semana d ON dh.id_dia = d.id_dia
            WHERE a.id_estudiante = ?
            ORDER BY a.fecha DESC, ha.numero_hora
            LIMIT 20
        `).all(estudianteId);

        // 7. Pagos y obligaciones
        const obligaciones = db.prepare(`
            SELECT 
                o.*,
                cp.nombre as concepto_nombre,
                cp.tipo as concepto_tipo
            FROM obligaciones_pago o
            INNER JOIN conceptos_pago cp ON o.id_concepto = cp.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY o.fecha_vencimiento DESC
        `).all(estudianteId) as { monto_original: number; monto_pendiente: number; estado: string }[];

        const totalDeuda = obligaciones.reduce((sum, o) => sum + o.monto_pendiente, 0);
        const totalPagado = obligaciones.reduce((sum, o) => sum + (o.monto_original - o.monto_pendiente), 0);
        const obligacionesPendientes = obligaciones.filter(o => o.estado !== 'PAGADO').length;

        // 8. Información migratoria (si es internacional)
        let infoMigratoria = null;
        if ((estudiante as { es_internacional: number }).es_internacional === 1) {
            infoMigratoria = db.prepare(`
                SELECT 
                    im.*,
                    pp.nombre as pais_procedencia_nombre
                FROM informacion_migratoria im
                LEFT JOIN paises pp ON im.pais_procedencia = pp.id_pais
                WHERE im.id_persona = ?
            `).get((estudiante as { id_persona: string }).id_persona);
        }

        // 9. Horario semanal
        const horario = db.prepare(`
            SELECT 
                d.nombre as dia_nombre,
                d.orden as dia_orden,
                ha.hora_inicio,
                ha.hora_fin,
                ha.numero_hora,
                c.nombre as curso_nombre,
                p.nombres as docente_nombres,
                p.apellidos as docente_apellidos,
                am.nombre as ambiente_nombre
            FROM detalle_horario dh
            INNER JOIN horarios_base hb ON dh.id_horario_base = hb.id_horario_base
            INNER JOIN secciones s ON hb.id_seccion = s.id_seccion
            INNER JOIN matriculas m ON m.id_seccion = s.id_seccion
            INNER JOIN dias_semana d ON dh.id_dia = d.id_dia
            INNER JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            INNER JOIN docentes doc ON dh.id_docente = doc.id_docente
            INNER JOIN personas p ON doc.id_persona = p.id_persona
            INNER JOIN ambientes am ON dh.id_ambiente = am.id_ambiente
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA'
            ORDER BY d.orden, ha.numero_hora
        `).all(estudianteId);

        return NextResponse.json({
            estudiante,
            matricula,
            apoderados,
            docentes,
            calificaciones: {
                lista: calificaciones,
                porPeriodo: Object.values(calificacionesPorPeriodo),
                estadisticas: {
                    total: calificaciones.length,
                    promedioGeneral: parseFloat(promedioGeneral.toFixed(2))
                }
            },
            asistencia: {
                ultimas: ultimasAsistencias,
                estadisticas: {
                    total: totalAsistencia,
                    presente,
                    tardanza,
                    falta,
                    justificado,
                    porcentajeAsistencia: totalAsistencia > 0
                        ? parseFloat(((presente / totalAsistencia) * 100).toFixed(1))
                        : 0
                }
            },
            pagos: {
                obligaciones,
                estadisticas: {
                    totalDeuda,
                    totalPagado,
                    obligacionesPendientes,
                    alDia: totalDeuda === 0
                }
            },
            infoMigratoria,
            horario
        });
    } catch (error) {
        console.error('Error fetching student profile:', error);
        return NextResponse.json({ error: 'Error al obtener perfil del estudiante' }, { status: 500 });
    }
}
