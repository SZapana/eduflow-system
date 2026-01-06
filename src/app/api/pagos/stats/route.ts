import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    try {
        const db = getDatabase();

        // Aggregations
        const stats = db.prepare(`
      SELECT 
        COALESCE(SUM(monto_pagado), 0) as totalRecaudado,
        COALESCE(SUM(monto_pendiente), 0) as totalPendiente,
        (SELECT COUNT(*) FROM pagos WHERE date(fecha_pago) = date('now', 'localtime')) as pagosHoy
      FROM obligaciones_pago
    `).get() as any;

        // Calculate generic "morosidad" percentage (obligations past due date with pending amount > 0)
        const morosidad = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN estado = 'VENCIDO' OR (fecha_vencimiento < date('now') AND monto_pendiente > 0) THEN 1 ELSE 0 END) as morosos
      FROM obligaciones_pago
    `).get() as any;

        const tasaMorosidad = morosidad.total > 0
            ? (morosidad.morosos / morosidad.total) * 100
            : 0;

        return NextResponse.json({
            totalRecaudado: stats.totalRecaudado,
            totalPendiente: stats.totalPendiente,
            pagosHoy: stats.pagosHoy,
            morosidad: tasaMorosidad
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json(
            { error: 'Error al obtener estadísticas' },
            { status: 500 }
        );
    }
}
