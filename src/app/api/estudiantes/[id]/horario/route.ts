import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET horario semanal del estudiante
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const { id } = params;

        // Verificar que el estudiante existe y obtener su sección actual
        const matriculaActual = db.prepare(`
            SELECT 
                m.id_matricula,
                m.id_seccion,
                s.codigo as seccion_codigo,
                g.nombre as grado_nombre,
                g.id_grado,
                n.nombre as nivel_nombre,
                ae.nombre as ano_escolar_nombre,
                ae.id_ano_escolar
            FROM matriculas m
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            INNER JOIN grados g ON s.id_grado = g.id_grado
            INNER JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA'
            ORDER BY ae.fecha_inicio DESC
            LIMIT 1
        `).get(id);

        if (!matriculaActual) {
            return NextResponse.json({
                matricula: null,
                horario: [],
                mensaje: 'El estudiante no tiene matrícula activa'
            });
        }

        // Obtener horario base de la sección
        const horarioBase = db.prepare(`
            SELECT id_horario_base, estado
            FROM horarios_base
            WHERE id_seccion = ? AND id_ano_escolar = ?
        `).get((matriculaActual as { id_seccion: string; id_ano_escolar: string }).id_seccion, (matriculaActual as { id_ano_escolar: string }).id_ano_escolar);

        if (!horarioBase) {
            return NextResponse.json({
                matricula: matriculaActual,
                horario: [],
                mensaje: 'No hay horario configurado para esta sección'
            });
        }

        // Obtener detalle del horario con toda la información
        const detalleHorario = db.prepare(`
            SELECT 
                dh.id_detalle_horario,
                dh.id_dia,
                ds.nombre as dia_nombre,
                ds.abreviacion as dia_abreviacion,
                ds.orden as dia_orden,
                dh.id_hora,
                ha.hora_inicio,
                ha.hora_fin,
                ha.numero_hora,
                dh.id_curso,
                c.nombre as curso_nombre,
                ac.nombre as area_nombre,
                dh.id_docente,
                doc.codigo_docente,
                doc.especialidad as docente_especialidad,
                p.nombres as docente_nombres,
                p.apellidos as docente_apellidos,
                p.email as docente_email,
                dh.id_ambiente,
                amb.nombre as ambiente_nombre,
                amb.tipo as ambiente_tipo
            FROM detalle_horario dh
            INNER JOIN dias_semana ds ON dh.id_dia = ds.id_dia
            INNER JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            INNER JOIN areas_curriculares ac ON c.id_area = ac.id_area
            INNER JOIN docentes doc ON dh.id_docente = doc.id_docente
            INNER JOIN personas p ON doc.id_persona = p.id_persona
            INNER JOIN ambientes amb ON dh.id_ambiente = amb.id_ambiente
            WHERE dh.id_horario_base = ?
            ORDER BY ds.orden, ha.numero_hora
        `).all((horarioBase as { id_horario_base: string }).id_horario_base);

        // Organizar por día para grid de horario
        const horarioPorDia: Record<string, unknown[]> = {};
        (detalleHorario as { dia_nombre: string }[]).forEach(clase => {
            if (!horarioPorDia[clase.dia_nombre]) {
                horarioPorDia[clase.dia_nombre] = [];
            }
            horarioPorDia[clase.dia_nombre].push(clase);
        });

        // Obtener lista única de docentes
        type DetalleDoc = { id_docente: string; docente_nombres: string; docente_apellidos: string; curso_nombre: string };
        const docentesMap = new Map<string, { id_docente: string; nombres: string; apellidos: string; curso: string }>();
        (detalleHorario as DetalleDoc[]).forEach(d => {
            if (!docentesMap.has(d.id_docente)) {
                docentesMap.set(d.id_docente, { id_docente: d.id_docente, nombres: d.docente_nombres, apellidos: d.docente_apellidos, curso: d.curso_nombre });
            }
        });
        const docentes = Array.from(docentesMap.values());

        // Obtener lista única de cursos
        type DetalleCurso = { id_curso: string; curso_nombre: string; area_nombre: string };
        const cursosMap = new Map<string, { id_curso: string; nombre: string; area: string }>();
        (detalleHorario as DetalleCurso[]).forEach(d => {
            if (!cursosMap.has(d.id_curso)) {
                cursosMap.set(d.id_curso, { id_curso: d.id_curso, nombre: d.curso_nombre, area: d.area_nombre });
            }
        });
        const cursos = Array.from(cursosMap.values());

        return NextResponse.json({
            matricula: matriculaActual,
            horario_base: horarioBase,
            horario: detalleHorario,
            horario_por_dia: horarioPorDia,
            resumen: {
                total_horas: detalleHorario.length,
                docentes,
                cursos,
                dias_clase: Object.keys(horarioPorDia).length
            }
        });
    } catch (error) {
        console.error('Error fetching horario:', error);
        return NextResponse.json(
            { error: 'Error al obtener horario' },
            { status: 500 }
        );
    }
}
