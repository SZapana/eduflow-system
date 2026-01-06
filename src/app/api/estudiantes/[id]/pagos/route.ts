import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET estado financiero del estudiante
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const { id } = params;

        // Verificar que el estudiante existe
        const estudiante = db.prepare('SELECT id_estudiante, codigo_estudiante FROM estudiantes WHERE id_estudiante = ?').get(id);
        if (!estudiante) {
            return NextResponse.json(
                { error: 'Estudiante no encontrado' },
                { status: 404 }
            );
        }

        // Obtener obligaciones de pago
        const obligaciones = db.prepare(`
            SELECT 
                o.id_obligacion,
                o.monto_original,
                o.monto_pendiente,
                o.fecha_vencimiento,
                o.estado,
                c.id_concepto,
                c.nombre as concepto_nombre,
                c.tipo as concepto_tipo
            FROM obligaciones_pago o
            INNER JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY o.fecha_vencimiento DESC
        `).all(id);

        // Obtener historial de pagos
        const pagos = db.prepare(`
            SELECT 
                p.id_pago,
                p.monto,
                p.fecha_pago,
                p.metodo_pago,
                o.id_obligacion,
                c.nombre as concepto_nombre,
                c.tipo as concepto_tipo
            FROM pagos p
            INNER JOIN obligaciones_pago o ON p.id_obligacion = o.id_obligacion
            INNER JOIN conceptos_pago c ON o.id_concepto = c.id_concepto
            WHERE o.id_estudiante = ?
            ORDER BY p.fecha_pago DESC
        `).all(id);

        // Calcular estadísticas
        const totalObligaciones = obligaciones.length;
        type Obligacion = { estado: string; monto_pendiente: number };
        const obligacionesPendientes = (obligaciones as Obligacion[]).filter(o => o.estado === 'PENDIENTE');
        const obligacionesVencidas = (obligaciones as Obligacion[]).filter(o => o.estado === 'VENCIDO');
        const obligacionesPagadas = (obligaciones as Obligacion[]).filter(o => o.estado === 'PAGADO');

        const montoPendiente = obligacionesPendientes.reduce((sum, o) => sum + o.monto_pendiente, 0);
        const montoVencido = obligacionesVencidas.reduce((sum, o) => sum + o.monto_pendiente, 0);
        const totalPagado = (pagos as { monto: number }[]).reduce((sum, p) => sum + p.monto, 0);

        // Agrupar obligaciones por tipo de concepto
        const porTipo: Record<string, { pendiente: number; vencido: number; pagado: number }> = {};
        (obligaciones as { concepto_tipo: string; estado: string; monto_pendiente: number }[]).forEach(o => {
            if (!porTipo[o.concepto_tipo]) {
                porTipo[o.concepto_tipo] = { pendiente: 0, vencido: 0, pagado: 0 };
            }
            if (o.estado === 'PENDIENTE') porTipo[o.concepto_tipo].pendiente += o.monto_pendiente;
            else if (o.estado === 'VENCIDO') porTipo[o.concepto_tipo].vencido += o.monto_pendiente;
            else if (o.estado === 'PAGADO') porTipo[o.concepto_tipo].pagado += o.monto_pendiente;
        });

        // Verificar próximos vencimientos (próximos 30 días)
        const hoy = new Date();
        const en30Dias = new Date(hoy.getTime() + 30 * 24 * 60 * 60 * 1000);
        const proximosVencimientos = (obligaciones as { estado: string; fecha_vencimiento: string }[]).filter(o => {
            if (o.estado !== 'PENDIENTE') return false;
            const fechaVenc = new Date(o.fecha_vencimiento);
            return fechaVenc >= hoy && fechaVenc <= en30Dias;
        });

        return NextResponse.json({
            estudiante,
            obligaciones,
            pagos,
            estadisticas: {
                total_obligaciones: totalObligaciones,
                pendientes: obligacionesPendientes.length,
                vencidas: obligacionesVencidas.length,
                pagadas: obligacionesPagadas.length,
                monto_pendiente: montoPendiente,
                monto_vencido: montoVencido,
                total_pagado: totalPagado,
                deuda_total: montoPendiente + montoVencido,
                por_tipo: porTipo
            },
            alertas: {
                tiene_deuda_vencida: obligacionesVencidas.length > 0,
                proximos_vencimientos: proximosVencimientos.length,
                detalle_proximos: proximosVencimientos
            }
        });
    } catch (error) {
        console.error('Error fetching pagos:', error);
        return NextResponse.json(
            { error: 'Error al obtener información de pagos' },
            { status: 500 }
        );
    }
}
