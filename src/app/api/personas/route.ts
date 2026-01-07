import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all personas with their roles and basic details
export async function GET() {
    try {
        const db = getDatabase();

        const personas = db.prepare(`
            SELECT 
                p.*,
                pa.nombre as pais_nombre,
                pa.nacionalidad,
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
            ORDER BY p.apellidos, p.nombres
        `).all();

        return NextResponse.json(personas);
    } catch (error) {
        console.error('Error fetching personas:', error);
        return NextResponse.json({ error: 'Error al obtener personas' }, { status: 500 });
    }
}

// POST create a new persona
export async function POST(request: NextRequest) {
    try {
        const db = getDatabase();
        const data = await request.json();

        // Check if document already exists
        const existing = db.prepare('SELECT id_persona FROM personas WHERE numero_documento = ?').get(data.numero_documento);
        if (existing) {
            return NextResponse.json({ error: 'Ya existe una persona con este número de documento' }, { status: 400 });
        }

        const id_persona = 'PER-' + Math.random().toString(36).substr(2, 9).toUpperCase();

        db.prepare(`
            INSERT INTO personas (
                id_persona, dni, tipo_documento, numero_documento, 
                id_pais, apellidos, nombres, fecha_nacimiento, 
                genero, telefono, email, direccion, estado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVO')
        `).run(
            id_persona,
            data.dni || null,
            data.tipo_documento,
            data.numero_documento,
            data.id_pais,
            data.apellidos,
            data.nombres,
            data.fecha_nacimiento || null,
            data.genero || null,
            data.telefono || null,
            data.email || null,
            data.direccion || null
        );

        return NextResponse.json({
            success: true,
            id_persona,
            message: 'Persona creada correctamente'
        });
    } catch (error) {
        console.error('Error creating persona:', error);
        return NextResponse.json({ error: 'Error al crear persona' }, { status: 500 });
    }
}
