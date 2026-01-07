
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const id = params.id;

        // --- 1. Matriculas ---
        const matriculas = db.prepare(`
            SELECT 
                m.*,
                s.codigo as seccion_codigo,
                g.nombre as grado_nombre,
                a.nombre as ano_nombre
            FROM matriculas m
            JOIN secciones s ON m.id_seccion = s.id_seccion
            JOIN grados g ON s.id_grado = g.id_grado
            JOIN anos_escolares a ON s.id_ano_escolar = a.id_ano_escolar
            WHERE m.id_estudiante = ?
            ORDER BY m.fecha_matricula DESC
        `).all(id);

        // --- 2. Apoderados ---
        const apoderados = db.prepare(`
            SELECT 
                a.*,
                p.nombres,
                p.apellidos,
                p.telefono,
                p.email,
                ea.es_principal
            FROM estudiante_apoderado ea
            JOIN apoderados a ON ea.id_apoderado = a.id_apoderado
            JOIN personas p ON a.id_persona = p.id_persona
            WHERE ea.id_estudiante = ?
            ORDER BY ea.es_principal DESC, p.apellidos
        `).all(id);

        // --- 3. Migracion ---
        let infoMigratoria = null;
        const estudiante = db.prepare(`
            SELECT id_persona FROM estudiantes WHERE id_estudiante = ?
        `).get(id) as { id_persona: string } | undefined;

        if (estudiante) {
            infoMigratoria = db.prepare(`
                SELECT 
                    im.*,
                    p.nombre as pais_procedencia_nombre
                FROM informacion_migratoria im
                LEFT JOIN paises p ON im.pais_procedencia = p.id_pais
                WHERE im.id_persona = ?
            `).get(estudiante.id_persona);
        }

        // --- 4. Horario ---
        let horarioData = null;
        // 4.1. Get active matricula for this student
        // Relaxed check: Just look for ACTIVA matricula, independent of School Year status strictly being 'EN_CURSO'
        const matriculaActiva = db.prepare(`
            SELECT m.id_matricula, s.id_seccion, s.codigo as seccion_codigo,
                   g.nombre as grado_nombre, n.nombre as nivel_nombre, 
                   ae.nombre as ano_escolar_nombre, ae.id_ano_escolar
            FROM matriculas m
            JOIN secciones s ON m.id_seccion = s.id_seccion
            JOIN grados g ON s.id_grado = g.id_grado
            JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA'
        `).get(id) as any;

        if (matriculaActiva) {
            // Find ANY schedule for this section/year, preferring ACTIVO, then fallback to any.
            // Since we can't easily do complicated preference in one get(), we'll just get the 'best' one.
            const horarioBase = db.prepare(`
                SELECT id_horario_base FROM horarios_base 
                WHERE id_seccion = ? AND id_ano_escolar = ?
                ORDER BY CASE WHEN estado = 'ACTIVO' THEN 1 ELSE 2 END, id_horario_base DESC
                LIMIT 1
            `).get(matriculaActiva.id_seccion, matriculaActiva.id_ano_escolar) as { id_horario_base: string } | undefined;

            if (horarioBase) {
                const horario = db.prepare(`
                    SELECT 
                        d.nombre as dia_nombre, 
                        d.orden as dia_orden,
                        h.hora_inicio, 
                        h.hora_fin,
                        h.numero_hora,
                        c.nombre as curso_nombre,
                        COALESCE(p.nombres, 'Sin') as docente_nombres,
                        COALESCE(p.apellidos, 'Docente') as docente_apellidos,
                        COALESCE(amb.nombre, 'Sin Aula') as ambiente_nombre
                    FROM detalle_horario dh
                    JOIN dias_semana d ON dh.id_dia = d.id_dia
                    JOIN horas_academicas h ON dh.id_hora = h.id_hora
                    JOIN cursos c ON dh.id_curso = c.id_curso
                    LEFT JOIN docentes doc ON dh.id_docente = doc.id_docente
                    LEFT JOIN personas p ON doc.id_persona = p.id_persona
                    LEFT JOIN ambientes amb ON dh.id_ambiente = amb.id_ambiente
                    WHERE dh.id_horario_base = ?
                    ORDER BY d.orden, h.hora_inicio
                `).all(horarioBase.id_horario_base);

                const docentes = db.prepare(`
                    SELECT DISTINCT 
                        COALESCE(p.nombres, 'Sin Docente') as nombres, 
                        COALESCE(p.apellidos, '') as apellidos, 
                        c.nombre as curso
                    FROM detalle_horario dh
                    LEFT JOIN docentes doc ON dh.id_docente = doc.id_docente
                    LEFT JOIN personas p ON doc.id_persona = p.id_persona
                    JOIN cursos c ON dh.id_curso = c.id_curso
                    WHERE dh.id_horario_base = ? AND p.nombres IS NOT NULL
                `).all(horarioBase.id_horario_base);

                horarioData = {
                    matricula: matriculaActiva,
                    horario,
                    resumen: {
                        total_horas: horario.length,
                        docentes
                    }
                };
            } else {
                horarioData = {
                    matricula: matriculaActiva,
                    horario: [],
                    resumen: null
                };
            }
        }

        // --- 5. Calificaciones ---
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
        `).all(id);

        let promedio = 0;
        if (calificaciones.length > 0) {
            const sum = calificaciones.reduce((acc: number, curr: any) => acc + curr.valor, 0);
            promedio = parseFloat((sum / calificaciones.length).toFixed(2));
        }

        const calificacionesData = {
            calificaciones,
            estadisticas: {
                total: calificaciones.length,
                promedio_general: promedio
            }
        };


        // --- 6. Asistencia ---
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
        `).all(id);

        const totalAsistencia = asistencia.length;
        const presente = asistencia.filter((a: any) => a.estado === 'PRESENTE').length;
        const tardanza = asistencia.filter((a: any) => a.estado === 'TARDANZA').length;
        const falta = asistencia.filter((a: any) => a.estado === 'FALTA').length;
        const justificado = asistencia.filter((a: any) => a.estado === 'JUSTIFICADO').length;

        const porcentaje = totalAsistencia > 0
            ? Math.round(((presente + tardanza) / totalAsistencia) * 100)
            : 100;

        const asistenciaData = {
            asistencia,
            estadisticas: {
                total: totalAsistencia,
                presente,
                tardanza,
                falta,
                justificado,
                porcentaje_asistencia: porcentaje
            }
        };

        // --- 7. Pagos ---
        const obligaciones = db.prepare(`
            SELECT 
                o.id_obligacion,
                c.nombre as concepto_nombre,
                o.monto_original,
                o.monto_pendiente,
                o.fecha_vencimiento,
                o.estado
            FROM obligaciones_pago o
            JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY o.fecha_vencimiento ASC
        `).all(id);

        const pagos = db.prepare(`
            SELECT 
                p.monto,
                p.fecha_pago,
                p.metodo_pago,
                c.nombre as concepto_nombre
            FROM pagos p
            JOIN obligaciones_pago o ON p.id_obligacion = o.id_obligacion
            JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY p.fecha_pago DESC
        `).all(id);

        const monto_pendiente = obligaciones.reduce((acc: number, curr: any) => acc + curr.monto_pendiente, 0);
        const total_pagado = pagos.reduce((acc: number, curr: any) => acc + curr.monto, 0);

        const vencidos = obligaciones.filter((o: any) => {
            return o.estado !== 'PAGADO' && new Date(o.fecha_vencimiento) < new Date();
        });

        const monto_vencido = vencidos.reduce((acc: number, curr: any) => acc + curr.monto_pendiente, 0);

        const pagosData = {
            obligaciones,
            pagos,
            estadisticas: {
                monto_pendiente,
                monto_vencido,
                total_pagado,
                deuda_total: monto_pendiente
            },
            alertas: {
                tiene_deuda_vencida: vencidos.length > 0,
                proximos_vencimientos: obligaciones.filter((o: any) => o.estado === 'PENDIENTE').length
            }
        };


        return NextResponse.json({
            matriculas,
            apoderados,
            infoMigratoria,
            horarioData,
            calificacionesData,
            asistenciaData,
            pagosData
        });

    } catch (error) {
        console.error('Error fetching full student details:', error);
        return NextResponse.json(
            { error: 'Error al obtener detalles completos' },
            { status: 500 }
        );
    }
}
