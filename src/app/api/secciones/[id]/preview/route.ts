import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const id_seccion = params.id;

        // 1. Get Section Info
        const seccion = db.prepare(`
            SELECT s.*, g.nombre as grado_nombre, g.id_grado, ae.nombre as ano_nombre, ae.id_ano_escolar
            FROM secciones s
            JOIN grados g ON s.id_grado = g.id_grado
            JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE s.id_seccion = ?
        `).get(id_seccion) as any;

        if (!seccion) {
            return NextResponse.json({ error: 'Sección no encontrada' }, { status: 404 });
        }

        // 2. Get Courses for this Grade
        const cursos = db.prepare(`
            SELECT c.id_curso, c.nombre, c.horas_semanales
            FROM curso_grado cg
            JOIN cursos c ON cg.id_curso = c.id_curso
            WHERE cg.id_grado = ?
        `).all(seccion.id_grado);

        // 3. Get Schedule Preview
        const horario = db.prepare(`
            SELECT 
                d.nombre as dia,
                d.orden,
                h.hora_inicio,
                h.hora_fin,
                c.nombre as curso
            FROM horarios_base hb
            JOIN detalle_horario dh ON hb.id_horario_base = dh.id_horario_base
            JOIN dias_semana d ON dh.id_dia = d.id_dia
            JOIN horas_academicas h ON dh.id_hora = h.id_hora
            JOIN cursos c ON dh.id_curso = c.id_curso
            WHERE hb.id_seccion = ? AND hb.estado = 'ACTIVO'
            ORDER BY d.orden, h.hora_inicio
        `).all(id_seccion);

        // 4. Get Payment Concept
        const conceptoPago = db.prepare(`
            SELECT * FROM conceptos_pago WHERE tipo = 'MATRICULA' LIMIT 1
        `).get();

        return NextResponse.json({
            seccion,
            cursos,
            horario,
            costo: conceptoPago
        });

    } catch (error) {
        console.error('Error getting section preview:', error);
        return NextResponse.json(
            { error: 'Error al obtener vista previa de la sección' },
            { status: 500 }
        );
    }
}
