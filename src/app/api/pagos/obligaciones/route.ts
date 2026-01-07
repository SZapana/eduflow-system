import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all obligaciones
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const estudianteId = searchParams.get('estudiante');

        const db = getDatabase();

        let query = `
      SELECT 
        o.id_obligacion,
        o.id_estudiante,
        o.id_concepto,
        o.id_ano_escolar,
        o.mes,
        o.monto_original as monto_total,
        o.monto_pagado,
        o.monto_pendiente,
        o.fecha_vencimiento,
        o.estado,
        p.nombres || ' ' || p.apellidos as estudiante_nombre,
        e.codigo_estudiante,
        c.nombre as concepto_nombre,
        a.nombre as ano_nombre
      FROM obligaciones_pago o
      JOIN estudiantes e ON o.id_estudiante = e.id_estudiante
      JOIN personas p ON e.id_persona = p.id_persona
      JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
      LEFT JOIN anos_escolares a ON o.id_ano_escolar = a.id_ano_escolar
    `;

        const params: string[] = [];
        if (estudianteId) {
            query += ` WHERE o.id_estudiante = ?`;
            params.push(estudianteId);
        }

        query += ` ORDER BY o.fecha_vencimiento DESC, p.apellidos`;

        const obligaciones = db.prepare(query).all(...params);

        return NextResponse.json(obligaciones);
    } catch (error) {
        console.error('Error fetching obligaciones:', error);
        return NextResponse.json(
            { error: 'Error al obtener obligaciones' },
            { status: 500 }
        );
    }
}

// POST create obligacion
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        const anoActivo = db.prepare("SELECT id_ano_escolar FROM anos_escolares WHERE estado = 'EN_CURSO'").get() as { id_ano_escolar: string } | undefined;

        if (!anoActivo) {
            return NextResponse.json(
                { error: 'No hay un año escolar activo para asociar la obligación' },
                { status: 400 }
            );
        }

        const id = generateId('OBL');

        db.prepare(`
      INSERT INTO obligaciones_pago (
        id_obligacion, id_estudiante, id_concepto, id_ano_escolar,
        mes, monto_original, monto_pendiente,
        fecha_vencimiento, estado, monto_pagado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE', 0)
    `).run(
            id,
            data.id_estudiante,
            data.id_concepto,
            anoActivo.id_ano_escolar,
            data.mes,
            data.monto_total, // Maps to monto_original
            data.monto_total, // Initial pendiente = total
            data.fecha_vencimiento
        );

        return NextResponse.json({ success: true, id }, { status: 201 });
    } catch (error) {
        console.error('Error creating obligacion:', error);
        return NextResponse.json(
            { error: 'Error al crear obligación' },
            { status: 500 }
        );
    }
}
