import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET horario for a section
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const seccionId = searchParams.get('seccion');

        const db = getDatabase();

        if (seccionId) {
            // Get horario base for section
            const horario = db.prepare(`
        SELECT h.*, s.codigo as seccion_codigo, g.nombre as grado_nombre
        FROM horarios_base h
        JOIN secciones s ON h.id_seccion = s.id_seccion
        JOIN grados g ON s.id_grado = g.id_grado
        WHERE h.id_seccion = ?
        ORDER BY h.id_ano_escolar DESC
        LIMIT 1
      `).get(seccionId) as { id_horario_base: string } | undefined;

            if (!horario) {
                return NextResponse.json({ horario: null, detalles: [] });
            }

            // Get detalles
            const detalles = db.prepare(`
        SELECT 
          dh.*,
          d.nombre as dia_nombre,
          ha.hora_inicio,
          ha.hora_fin,
          c.nombre as curso_nombre,
          COALESCE(p.apellidos || ', ' || p.nombres, 'Sin asignar') as docente_nombre,
          am.nombre as ambiente_nombre
        FROM detalle_horario dh
        JOIN dias_semana d ON dh.id_dia = d.id_dia
        JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
        JOIN cursos c ON dh.id_curso = c.id_curso
        LEFT JOIN docentes doc ON dh.id_docente = doc.id_docente
        LEFT JOIN personas p ON doc.id_persona = p.id_persona
        JOIN ambientes am ON dh.id_ambiente = am.id_ambiente
        WHERE dh.id_horario_base = ?
        ORDER BY d.orden, ha.numero_hora
      `).all(horario.id_horario_base);

            return NextResponse.json({ horario, detalles });
        }

        // Get all horarios
        const horarios = db.prepare(`
      SELECT h.*, s.codigo as seccion_codigo, g.nombre as grado_nombre
      FROM horarios_base h
      JOIN secciones s ON h.id_seccion = s.id_seccion
      JOIN grados g ON s.id_grado = g.id_grado
      ORDER BY g.nombre, s.codigo
    `).all();

        return NextResponse.json(horarios);
    } catch (error) {
        console.error('Error fetching horarios:', error);
        return NextResponse.json(
            { error: 'Error al obtener horarios' },
            { status: 500 }
        );
    }
}

// POST create horario base
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check if already exists
        const existing = db.prepare(`
      SELECT id_horario_base FROM horarios_base 
      WHERE id_seccion = ? AND id_ano_escolar = ?
    `).get(data.id_seccion, data.id_ano_escolar);

        if (existing) {
            return NextResponse.json(
                { error: 'Ya existe un horario para esta sección en este año' },
                { status: 400 }
            );
        }

        const id = generateId('HOB');

        db.prepare(`
      INSERT INTO horarios_base (id_horario_base, id_seccion, id_ano_escolar, estado)
      VALUES (?, ?, ?, 'BORRADOR')
    `).run(id, data.id_seccion, data.id_ano_escolar);

        const horario = db.prepare('SELECT * FROM horarios_base WHERE id_horario_base = ?').get(id);

        return NextResponse.json(horario, { status: 201 });
    } catch (error) {
        console.error('Error creating horario:', error);
        return NextResponse.json(
            { error: 'Error al crear horario' },
            { status: 500 }
        );
    }
}
