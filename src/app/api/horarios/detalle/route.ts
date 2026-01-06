import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// POST create detalle horario
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for conflicts - same ambiente at same time
        const conflictAmbiente = db.prepare(`
      SELECT dh.id_detalle_horario, c.nombre as curso_nombre
      FROM detalle_horario dh
      JOIN horarios_base h ON dh.id_horario_base = h.id_horario_base
      JOIN cursos c ON dh.id_curso = c.id_curso
      WHERE dh.id_dia = ? AND dh.id_hora = ? AND dh.id_ambiente = ?
      AND h.id_ano_escolar = (SELECT id_ano_escolar FROM horarios_base WHERE id_horario_base = ?)
    `).get(data.id_dia, data.id_hora, data.id_ambiente, data.id_horario_base) as { curso_nombre: string } | undefined;

        if (conflictAmbiente) {
            return NextResponse.json(
                { error: `Conflicto: El ambiente ya está ocupado por "${conflictAmbiente.curso_nombre}" en este horario` },
                { status: 400 }
            );
        }

        // Check for conflicts - same docente at same time
        const conflictDocente = db.prepare(`
      SELECT dh.id_detalle_horario, c.nombre as curso_nombre, s.codigo as seccion_codigo
      FROM detalle_horario dh
      JOIN horarios_base h ON dh.id_horario_base = h.id_horario_base
      JOIN secciones s ON h.id_seccion = s.id_seccion
      JOIN cursos c ON dh.id_curso = c.id_curso
      WHERE dh.id_dia = ? AND dh.id_hora = ? AND dh.id_docente = ?
      AND h.id_ano_escolar = (SELECT id_ano_escolar FROM horarios_base WHERE id_horario_base = ?)
    `).get(data.id_dia, data.id_hora, data.id_docente, data.id_horario_base) as { curso_nombre: string; seccion_codigo: string } | undefined;

        if (conflictDocente) {
            return NextResponse.json(
                { error: `Conflicto: El docente ya tiene "${conflictDocente.curso_nombre}" en sección ${conflictDocente.seccion_codigo}` },
                { status: 400 }
            );
        }

        const id = generateId('DEH');

        db.prepare(`
      INSERT INTO detalle_horario (id_detalle_horario, id_horario_base, id_dia, id_hora, id_curso, id_docente, id_ambiente)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, data.id_horario_base, data.id_dia, data.id_hora, data.id_curso, data.id_docente, data.id_ambiente);

        const detalle = db.prepare(`
      SELECT 
        dh.*,
        d.nombre as dia_nombre,
        ha.hora_inicio,
        ha.hora_fin,
        c.nombre as curso_nombre,
        p.apellidos || ', ' || p.nombres as docente_nombre,
        am.nombre as ambiente_nombre
      FROM detalle_horario dh
      JOIN dias_semana d ON dh.id_dia = d.id_dia
      JOIN horas_academicas ha ON dh.id_hora = ha.id_hora
      JOIN cursos c ON dh.id_curso = c.id_curso
      JOIN docentes doc ON dh.id_docente = doc.id_docente
      JOIN personas p ON doc.id_persona = p.id_persona
      JOIN ambientes am ON dh.id_ambiente = am.id_ambiente
      WHERE dh.id_detalle_horario = ?
    `).get(id);

        return NextResponse.json(detalle, { status: 201 });
    } catch (error) {
        console.error('Error creating detalle:', error);
        return NextResponse.json(
            { error: 'Error al crear detalle de horario' },
            { status: 500 }
        );
    }
}

// PUT update detalle horario
export async function PUT(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for conflicts - same ambiente
        const conflictAmbiente = db.prepare(`
      SELECT dh.id_detalle_horario, c.nombre as curso_nombre
      FROM detalle_horario dh
      JOIN horarios_base h ON dh.id_horario_base = h.id_horario_base
      JOIN cursos c ON dh.id_curso = c.id_curso
      WHERE dh.id_dia = ? AND dh.id_hora = ? AND dh.id_ambiente = ?
      AND dh.id_detalle_horario != ?
      AND h.id_ano_escolar = (SELECT id_ano_escolar FROM horarios_base WHERE id_horario_base = ?)
    `).get(data.id_dia, data.id_hora, data.id_ambiente, data.id_detalle_horario, data.id_horario_base) as { curso_nombre: string } | undefined;

        if (conflictAmbiente) {
            return NextResponse.json(
                { error: `Conflicto: El ambiente ya está ocupado por "${conflictAmbiente.curso_nombre}"` },
                { status: 400 }
            );
        }

        // Check for conflicts - same docente
        const conflictDocente = db.prepare(`
      SELECT dh.id_detalle_horario, c.nombre as curso_nombre, s.codigo as seccion_codigo
      FROM detalle_horario dh
      JOIN horarios_base h ON dh.id_horario_base = h.id_horario_base
      JOIN secciones s ON h.id_seccion = s.id_seccion
      JOIN cursos c ON dh.id_curso = c.id_curso
      WHERE dh.id_dia = ? AND dh.id_hora = ? AND dh.id_docente = ?
      AND dh.id_detalle_horario != ?
      AND h.id_ano_escolar = (SELECT id_ano_escolar FROM horarios_base WHERE id_horario_base = ?)
    `).get(data.id_dia, data.id_hora, data.id_docente, data.id_detalle_horario, data.id_horario_base) as { curso_nombre: string; seccion_codigo: string } | undefined;

        if (conflictDocente) {
            return NextResponse.json(
                { error: `Conflicto: El docente ya tiene "${conflictDocente.curso_nombre}" en sección ${conflictDocente.seccion_codigo}` },
                { status: 400 }
            );
        }

        db.prepare(`
      UPDATE detalle_horario SET
        id_curso = ?,
        id_docente = ?,
        id_ambiente = ?
      WHERE id_detalle_horario = ?
    `).run(data.id_curso, data.id_docente, data.id_ambiente, data.id_detalle_horario);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating detalle:', error);
        return NextResponse.json(
            { error: 'Error al actualizar detalle' },
            { status: 500 }
        );
    }
}
