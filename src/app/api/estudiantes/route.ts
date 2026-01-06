import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all estudiantes
export async function GET() {
  try {
    const db = getDatabase();
    const estudiantes = db.prepare(`
      SELECT 
        e.*,
        p.dni,
        p.nombres,
        p.apellidos,
        p.numero_documento,
        p.tipo_documento,
        p.email,
        p.telefono,
        p.genero,
        p.fecha_nacimiento,
        p.direccion,
        p.estado as estado_persona,
        p.fecha_registro,
        p.id_pais,
        pa_res.nombre as pais_residencia,
        pa_res.nacionalidad as nacionalidad_residencia,
        pa_ori.nombre as pais_origen,
        pa_ori.nacionalidad as nacionalidad_origen
      FROM estudiantes e
      JOIN personas p ON e.id_persona = p.id_persona
      LEFT JOIN paises pa_res ON p.id_pais = pa_res.id_pais
      LEFT JOIN paises pa_ori ON e.id_pais_origen = pa_ori.id_pais
      ORDER BY p.apellidos, p.nombres
    `).all();

    return NextResponse.json(estudiantes);
  } catch (error) {
    console.error('Error fetching estudiantes:', error);
    return NextResponse.json(
      { error: 'Error al obtener estudiantes' },
      { status: 500 }
    );
  }
}

// POST create new estudiante (with persona)
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const db = getDatabase();

    // Check for duplicate document number
    const existingPersona = db.prepare(`
          SELECT id_persona FROM personas 
          WHERE tipo_documento = ? AND numero_documento = ?
        `).get(data.tipo_documento || 'DNI', data.numero_documento) as { id_persona: string } | undefined;

    let personaId: string;

    if (existingPersona) {
      // Persona ya existe - verificar si ya es estudiante
      const yaEsEstudiante = db.prepare(`
        SELECT id_estudiante FROM estudiantes WHERE id_persona = ?
      `).get(existingPersona.id_persona);

      if (yaEsEstudiante) {
        return NextResponse.json(
          { error: 'Esta persona ya está registrada como estudiante' },
          { status: 400 }
        );
      }

      // Reutilizar persona existente
      personaId = existingPersona.id_persona;
    } else {
      // Crear nueva persona
      personaId = generateId('PER');

      db.prepare(`
        INSERT INTO personas (
          id_persona, dni, tipo_documento, numero_documento, id_pais,
          apellidos, nombres, fecha_nacimiento, genero, telefono, email, direccion
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        personaId,
        data.dni || null,
        data.tipo_documento || 'DNI',
        data.numero_documento,
        data.id_pais || 'PAIS-0001',
        data.apellidos,
        data.nombres,
        data.fecha_nacimiento || null,
        data.genero || null,
        data.telefono || null,
        data.email || null,
        data.direccion || null
      );
    }

    // Check for duplicate student code
    const existingEstudiante = db.prepare(`
          SELECT id_estudiante FROM estudiantes 
          WHERE codigo_estudiante = ?
        `).get(data.codigo_estudiante);

    if (existingEstudiante) {
      return NextResponse.json(
        { error: 'Ya existe un estudiante con ese código' },
        { status: 400 }
      );
    }

    // Create estudiante with persona (new or existing)
    const estudianteId = generateId('EST');

    db.prepare(`
      INSERT INTO estudiantes (
        id_estudiante, id_persona, id_pais_origen, codigo_estudiante,
        fecha_ingreso, es_internacional
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      estudianteId,
      personaId,
      data.id_pais_origen || null,
      data.codigo_estudiante,
      data.fecha_ingreso,
      data.es_internacional ? 1 : 0
    );

    const estudiante = db.prepare(`
      SELECT e.*, p.nombres, p.apellidos, p.numero_documento
      FROM estudiantes e
      JOIN personas p ON e.id_persona = p.id_persona
      WHERE e.id_estudiante = ?
    `).get(estudianteId);

    return NextResponse.json(estudiante, { status: 201 });
  } catch (error) {
    console.error('Error creating estudiante:', error);
    return NextResponse.json(
      { error: 'Error al crear estudiante' },
      { status: 500 }
    );
  }
}
