import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET asistencia with filters
export async function GET(request: NextRequest) {
    try {
        const db = getDatabase();
        const { searchParams } = new URL(request.url);
        const fecha = searchParams.get('fecha');
        const seccionId = searchParams.get('seccion');
        const estudianteId = searchParams.get('estudiante');

        let query = `
            SELECT 
                a.id_asistencia,
                a.id_estudiante,
                a.id_detalle_horario,
                a.fecha,
                a.estado,
                e.codigo_estudiante,
                p.nombres,
                p.apellidos,
                c.nombre as curso_nombre,
                d.nombre as dia_nombre,
                ha.hora_inicio,
                ha.hora_fin,
                s.id_seccion,
                s.codigo as seccion_codigo,
                g.nombre as grado_nombre
            FROM asistencia a
            INNER JOIN estudiantes e ON a.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            INNER JOIN detalle_horario dh ON a.id_detalle_horario = dh.id_detalle_horario
            INNER JOIN cursos c ON dh.id_curso = c.id_curso
            INNER JOIN dias_semana d ON dh.id_dia = d.id_dia
            INNER JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
            INNER JOIN horarios_base hb ON dh.id_horario_base = hb.id_horario_base
            INNER JOIN secciones s ON hb.id_seccion = s.id_seccion
            INNER JOIN grados g ON s.id_grado = g.id_grado
            WHERE 1=1
        `;

        const params: string[] = [];

        if (fecha) {
            query += ' AND a.fecha = ?';
            params.push(fecha);
        }
        if (seccionId) {
            query += ' AND s.id_seccion = ?';
            params.push(seccionId);
        }
        if (estudianteId) {
            query += ' AND a.id_estudiante = ?';
            params.push(estudianteId);
        }

        query += ' ORDER BY a.fecha DESC, p.apellidos, p.nombres LIMIT 500';

        const asistencias = db.prepare(query).all(...params);

        // Estadísticas
        const stats = db.prepare(`
            SELECT 
                estado,
                COUNT(*) as total
            FROM asistencia
            ${fecha ? "WHERE fecha = '" + fecha + "'" : ''}
            GROUP BY estado
        `).all();

        return NextResponse.json({
            asistencias,
            estadisticas: stats,
            total: asistencias.length
        });
    } catch (error) {
        console.error('Error fetching asistencia:', error);
        return NextResponse.json({ error: 'Error al obtener asistencias' }, { status: 500 });
    }
}

// POST registrar asistencia
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Puede ser un registro individual o masivo
        if (Array.isArray(data)) {
            // Registro masivo
            const insertStmt = db.prepare(`
                INSERT OR REPLACE INTO asistencia (id_asistencia, id_estudiante, id_detalle_horario, fecha, estado)
                VALUES (?, ?, ?, ?, ?)
            `);

            let count = 0;
            for (const item of data) {
                const id = item.id_asistencia || generateId('ASI');
                insertStmt.run(id, item.id_estudiante, item.id_detalle_horario, item.fecha, item.estado);
                count++;
            }

            return NextResponse.json({ success: true, registrados: count });
        } else {
            // Registro individual
            const id = generateId('ASI');
            db.prepare(`
                INSERT INTO asistencia (id_asistencia, id_estudiante, id_detalle_horario, fecha, estado)
                VALUES (?, ?, ?, ?, ?)
            `).run(id, data.id_estudiante, data.id_detalle_horario, data.fecha, data.estado);

            return NextResponse.json({ id_asistencia: id }, { status: 201 });
        }
    } catch (error) {
        console.error('Error creating asistencia:', error);
        return NextResponse.json({ error: 'Error al registrar asistencia' }, { status: 500 });
    }
}

// PUT actualizar asistencia
export async function PUT(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        db.prepare(`UPDATE asistencia SET estado = ? WHERE id_asistencia = ?`).run(data.estado, data.id_asistencia);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating asistencia:', error);
        return NextResponse.json({ error: 'Error al actualizar asistencia' }, { status: 500 });
    }
}
