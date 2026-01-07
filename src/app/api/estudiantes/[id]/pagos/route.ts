import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        // Obligaciones
        const obligaciones = db.prepare(`
            SELECT 
                o.id_obligacion,
                c.nombre as concepto_nombre,
                o.monto_original,
                o.monto_pendiente,
                o.fecha_vencimiento,
                o.estado
            FROM obligaciones_pago o
            JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY o.fecha_vencimiento ASC
        `).all(params.id);

        // Pagos realizados
        const pagos = db.prepare(`
            SELECT 
                p.monto,
                p.fecha_pago,
                p.metodo_pago,
                c.nombre as concepto_nombre
            FROM pagos p
            JOIN obligaciones_pago o ON p.id_obligacion = o.id_obligacion
            JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY p.fecha_pago DESC
        `).all(params.id);

        // Stats
        const monto_pendiente = obligaciones.reduce((acc: number, curr: any) => acc + curr.monto_pendiente, 0);
        const total_pagado = pagos.reduce((acc: number, curr: any) => acc + curr.monto, 0);

        const vencidos = obligaciones.filter((o: any) => {
            return o.estado !== 'PAGADO' && new Date(o.fecha_vencimiento) < new Date();
        });

        const monto_vencido = vencidos.reduce((acc: number, curr: any) => acc + curr.monto_pendiente, 0);
        const deuda_total = monto_pendiente; // Simplification

        return NextResponse.json({
            obligaciones,
            pagos,
            estadisticas: {
                monto_pendiente,
                monto_vencido,
                total_pagado,
                deuda_total
            },
            alertas: {
                tiene_deuda_vencida: vencidos.length > 0,
                proximos_vencimientos: obligaciones.filter((o: any) => o.estado === 'PENDIENTE').length
            }
        });

    } catch (error) {
        console.error('Error fetching pagos:', error);
        return NextResponse.json(
            { error: 'Error al obtener pagos' },
            { status: 500 }
        );
    }
}
