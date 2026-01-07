import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all docentes with full persona info
export async function GET() {
    try {
        const db = getDatabase();
        const docentes = db.prepare(`
      SELECT 
        d.*,
        p.dni,
        p.tipo_documento,
        p.numero_documento,
        p.nombres,
        p.apellidos,
        p.fecha_nacimiento,
        p.genero,
        p.email,
        p.telefono,
        p.direccion,
        p.fecha_registro,
        p.id_pais,
        pa.nombre as pais_nombre,
        pa.nacionalidad
      FROM docentes d
      JOIN personas p ON d.id_persona = p.id_persona
      LEFT JOIN paises pa ON p.id_pais = pa.id_pais
      ORDER BY p.apellidos, p.nombres
    `).all();

        return NextResponse.json(docentes);
    } catch (error) {
        console.error('Error fetching docentes:', error);
        return NextResponse.json(
            { error: 'Error al obtener docentes' },
            { status: 500 }
        );
    }
}

// POST create new docente
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for duplicate document
        const existingPersona = db.prepare(`
            SELECT id_persona FROM personas 
            WHERE tipo_documento = ? AND numero_documento = ?
        `).get(data.tipo_documento || 'DNI', data.numero_documento) as { id_persona: string } | undefined;

        let personaId: string;

        if (existingPersona) {
            // Persona ya existe - verificar si ya es docente
            const yaEsDocente = db.prepare(`
                SELECT id_docente FROM docentes WHERE id_persona = ?
            `).get(existingPersona.id_persona);

            if (yaEsDocente) {
                return NextResponse.json(
                    { error: 'Esta persona ya está registrada como docente' },
                    { status: 400 }
                );
            }

            // Reutilizar persona existente
            personaId = existingPersona.id_persona;
        } else {
            // Crear nueva persona ID
            personaId = generateId('PER');
        }

        // Check for duplicate docente code
        const existingDocente = db.prepare(`
            SELECT id_docente FROM docentes WHERE codigo_docente = ?
        `).get(data.codigo_docente);

        if (existingDocente) {
            return NextResponse.json(
                { error: 'Ya existe un docente con ese código' },
                { status: 400 }
            );
        }

        // Create docente ID
        const docenteId = generateId('DOC');

        // Transaction for atomicity
        const transaction = db.transaction(() => {
            if (!existingPersona) {
                // Crear nueva persona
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

            db.prepare(`
                INSERT INTO docentes (id_docente, id_persona, codigo_docente, especialidad, estado)
                VALUES (?, ?, ?, ?, 'ACTIVO')
            `).run(docenteId, personaId, data.codigo_docente, data.especialidad || null);
        });

        transaction();

        const docente = db.prepare(`
            SELECT d.*, p.nombres, p.apellidos, p.numero_documento
            FROM docentes d
            JOIN personas p ON d.id_persona = p.id_persona
            WHERE d.id_docente = ?
        `).get(docenteId);

        return NextResponse.json(docente, { status: 201 });
    } catch (error) {
        console.error('Error creating docente:', error);
        return NextResponse.json(
            { error: 'Error al crear docente' },
            { status: 500 }
        );
    }
}
