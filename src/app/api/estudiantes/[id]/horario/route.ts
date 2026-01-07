import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // 1. Get active matricula for this student
        const matricula = db.prepare(`
            SELECT m.id_matricula, s.id_seccion, s.codigo as seccion_codigo,
                   g.nombre as grado_nombre, n.nombre as nivel_nombre, 
                   ae.nombre as ano_escolar_nombre, ae.id_ano_escolar
            FROM matriculas m
            JOIN secciones s ON m.id_seccion = s.id_seccion
            JOIN grados g ON s.id_grado = g.id_grado
            JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE m.id_estudiante = ? AND m.estado = 'ACTIVA' AND ae.estado = 'EN_CURSO'
        `).get(params.id) as any;

        if (!matricula) {
            // Return empty structure instead of 404 to be nicer to UI? 
            // Actually UI handles null, but let's return null structure
            return NextResponse.json({
                matricula: null,
                horario: [],
                resumen: null
            });
        }

        // 2. Get Horario Base for this section
        const horarioBase = db.prepare(`
            SELECT id_horario_base FROM horarios_base 
            WHERE id_seccion = ? AND id_ano_escolar = ? AND estado = 'ACTIVO'
        `).get(matricula.id_seccion, matricula.id_ano_escolar) as { id_horario_base: string } | undefined;

        if (!horarioBase) {
            return NextResponse.json({
                matricula,
                horario: [],
                resumen: null
            });
        }

        // 3. Get Details
        const horario = db.prepare(`
            SELECT 
                d.nombre as dia_nombre, 
                d.orden as dia_orden,
                h.hora_inicio, 
                h.hora_fin,
                h.numero_hora,
                c.nombre as curso_nombre,
                p.nombres as docente_nombres,
                p.apellidos as docente_apellidos,
                amb.nombre as ambiente_nombre
            FROM detalle_horario dh
            JOIN dias_semana d ON dh.id_dia = d.id_dia
            JOIN horas_academicas h ON dh.id_hora = h.id_hora
            JOIN cursos c ON dh.id_curso = c.id_curso
            JOIN docentes doc ON dh.id_docente = doc.id_docente
            JOIN personas p ON doc.id_persona = p.id_persona
            JOIN ambientes amb ON dh.id_ambiente = amb.id_ambiente
            WHERE dh.id_horario_base = ?
            ORDER BY d.orden, h.hora_inicio
        `).all(horarioBase.id_horario_base);

        // 4. Summarize
        const docentes = db.prepare(`
            SELECT DISTINCT p.nombres, p.apellidos, c.nombre as curso
            FROM detalle_horario dh
            JOIN docentes doc ON dh.id_docente = doc.id_docente
            JOIN personas p ON doc.id_persona = p.id_persona
            JOIN cursos c ON dh.id_curso = c.id_curso
            WHERE dh.id_horario_base = ?
        `).all(horarioBase.id_horario_base);

        return NextResponse.json({
            matricula,
            horario,
            resumen: {
                total_horas: horario.length,
                docentes
            }
        });

    } catch (error) {
        console.error('Error fetching student schedule:', error);
        return NextResponse.json(
            { error: 'Error al obtener horario' },
            { status: 500 }
        );
    }
}
