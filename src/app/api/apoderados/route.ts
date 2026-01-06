import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all apoderados
export async function GET() {
    try {
        const db = getDatabase();
        const apoderados = db.prepare(`
            SELECT 
                a.*,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.tipo_documento,
                p.telefono,
                p.email,
                p.direccion,
                p.genero,
                p.estado as persona_estado,
                pa.nombre as pais_nombre
            FROM apoderados a
            INNER JOIN personas p ON a.id_persona = p.id_persona
            LEFT JOIN paises pa ON p.id_pais = pa.id_pais
            ORDER BY p.apellidos, p.nombres
        `).all();

        return NextResponse.json(apoderados);
    } catch (error) {
        console.error('Error fetching apoderados:', error);
        return NextResponse.json(
            { error: 'Error al obtener apoderados' },
            { status: 500 }
        );
    }
}

// POST create new apoderado (reutiliza persona existente si hay)
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Buscar persona existente
        const existingPersona = db.prepare(`
            SELECT id_persona FROM personas 
            WHERE tipo_documento = ? AND numero_documento = ?
        `).get(data.tipo_documento || 'DNI', data.numero_documento) as { id_persona: string } | undefined;

        let personaId: string;

        if (existingPersona) {
            // Verificar si ya es apoderado
            const yaEsApoderado = db.prepare(`
                SELECT id_apoderado FROM apoderados WHERE id_persona = ?
            `).get(existingPersona.id_persona);

            if (yaEsApoderado) {
                return NextResponse.json(
                    { error: 'Esta persona ya está registrada como apoderado' },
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

        // Crear apoderado
        const apoderadoId = generateId('APO');

        db.prepare(`
            INSERT INTO apoderados (id_apoderado, id_persona, parentesco, ocupacion)
            VALUES (?, ?, ?, ?)
        `).run(apoderadoId, personaId, data.parentesco, data.ocupacion || null);

        const apoderado = db.prepare(`
            SELECT a.*, p.nombres, p.apellidos, p.numero_documento
            FROM apoderados a
            JOIN personas p ON a.id_persona = p.id_persona
            WHERE a.id_apoderado = ?
        `).get(apoderadoId);

        return NextResponse.json(apoderado, { status: 201 });
    } catch (error) {
        console.error('Error creating apoderado:', error);
        return NextResponse.json(
            { error: 'Error al crear apoderado' },
            { status: 500 }
        );
    }
}
