import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

interface Persona {
    id_persona: string;
    dni: string | null;
    tipo_documento: string;
    numero_documento: string;
    id_pais: string;
    apellidos: string;
    nombres: string;
    fecha_nacimiento: string | null;
    genero: string | null;
    telefono: string | null;
    email: string | null;
    direccion: string | null;
    estado: string;
    fecha_registro: string;
}

// GET all personas with comprehensive details
export async function GET() {
    try {
        const db = getDatabase();
        const personas = db.prepare(`
            SELECT 
                p.*,
                pa.nombre as pais_nombre,
                pa.nacionalidad as nacionalidad,
                pa.codigo_iso as pais_codigo_iso,
                e.id_estudiante,
                e.codigo_estudiante,
                e.estado as estado_estudiante,
                e.es_internacional,
                d.id_docente,
                d.codigo_docente,
                d.especialidad,
                d.estado as estado_docente,
                a.id_apoderado,
                a.parentesco,
                a.ocupacion
            FROM personas p 
            LEFT JOIN paises pa ON p.id_pais = pa.id_pais
            LEFT JOIN estudiantes e ON p.id_persona = e.id_persona
            LEFT JOIN docentes d ON p.id_persona = d.id_persona
            LEFT JOIN apoderados a ON p.id_persona = a.id_persona
            ORDER BY p.fecha_registro DESC
        `).all();

        return NextResponse.json(personas);
    } catch (error) {
        console.error('Error fetching personas:', error);
        return NextResponse.json(
            { error: 'Error al obtener personas' },
            { status: 500 }
        );
    }
}

// POST create new persona
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Check for duplicate document number
        const existing = db.prepare(`
          SELECT id_persona FROM personas 
          WHERE tipo_documento = ? AND numero_documento = ?
        `).get(data.tipo_documento || 'DNI', data.numero_documento);

        if (existing) {
            return NextResponse.json(
                { error: 'Ya existe una persona con ese tipo y número de documento' },
                { status: 400 }
            );
        }

        const id = generateId('PER');

        db.prepare(`
      INSERT INTO personas (
        id_persona, dni, tipo_documento, numero_documento, id_pais,
        apellidos, nombres, fecha_nacimiento, genero, telefono, email, direccion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            id,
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

        const persona = db.prepare('SELECT * FROM personas WHERE id_persona = ?').get(id);

        return NextResponse.json(persona, { status: 201 });
    } catch (error) {
        console.error('Error creating persona:', error);
        return NextResponse.json(
            { error: 'Error al crear persona' },
            { status: 500 }
        );
    }
}
