import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET informacion migratoria de un estudiante
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const db = getDatabase();

        // Get estudiante's persona id
        const estudiante = db.prepare(`
            SELECT e.id_persona FROM estudiantes e WHERE e.id_estudiante = ?
        `).get(id) as { id_persona: string } | undefined;

        if (!estudiante) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        const infoMigratoria = db.prepare(`
            SELECT 
                im.*,
                pp.nombre as pais_procedencia_nombre,
                pp.nacionalidad as nacionalidad_procedencia
            FROM informacion_migratoria im
            LEFT JOIN paises pp ON im.pais_procedencia = pp.id_pais
            WHERE im.id_persona = ?
        `).get(estudiante.id_persona);

        return NextResponse.json(infoMigratoria || null);
    } catch (error) {
        console.error('Error fetching info migratoria:', error);
        return NextResponse.json(
            { error: 'Error al obtener información migratoria' },
            { status: 500 }
        );
    }
}

// POST/PUT create or update informacion migratoria
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const data = await request.json();
        const db = getDatabase();

        // Get estudiante's persona id
        const estudiante = db.prepare(`
            SELECT e.id_persona FROM estudiantes e WHERE e.id_estudiante = ?
        `).get(id) as { id_persona: string } | undefined;

        if (!estudiante) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        // Check if already exists
        const existing = db.prepare(`
            SELECT id_info_migratoria FROM informacion_migratoria WHERE id_persona = ?
        `).get(estudiante.id_persona) as { id_info_migratoria: string } | undefined;

        if (existing) {
            // Update existing
            db.prepare(`
                UPDATE informacion_migratoria SET
                    tipo_visa = ?,
                    numero_visa = ?,
                    fecha_emision_visa = ?,
                    fecha_expiracion_visa = ?,
                    permiso_estudio = ?,
                    fecha_ingreso_pais = ?,
                    institucion_procedencia = ?,
                    pais_procedencia = ?,
                    observaciones = ?
                WHERE id_info_migratoria = ?
            `).run(
                data.tipo_visa || null,
                data.numero_visa || null,
                data.fecha_emision_visa || null,
                data.fecha_expiracion_visa || null,
                data.permiso_estudio || null,
                data.fecha_ingreso_pais || null,
                data.institucion_procedencia || null,
                data.pais_procedencia || null,
                data.observaciones || null,
                existing.id_info_migratoria
            );

            return NextResponse.json({ success: true, updated: true });
        } else {
            // Create new
            const newId = generateId('MIG');

            db.prepare(`
                INSERT INTO informacion_migratoria (
                    id_info_migratoria, id_persona, tipo_visa, numero_visa,
                    fecha_emision_visa, fecha_expiracion_visa, permiso_estudio,
                    fecha_ingreso_pais, institucion_procedencia, pais_procedencia, observaciones
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                newId,
                estudiante.id_persona,
                data.tipo_visa || null,
                data.numero_visa || null,
                data.fecha_emision_visa || null,
                data.fecha_expiracion_visa || null,
                data.permiso_estudio || null,
                data.fecha_ingreso_pais || null,
                data.institucion_procedencia || null,
                data.pais_procedencia || null,
                data.observaciones || null
            );

            return NextResponse.json({ success: true, created: true, id: newId }, { status: 201 });
        }
    } catch (error) {
        console.error('Error saving info migratoria:', error);
        return NextResponse.json(
            { error: 'Error al guardar información migratoria' },
            { status: 500 }
        );
    }
}
