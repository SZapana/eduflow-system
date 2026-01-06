import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// POST registers a new payment
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        const { id_obligacion, monto, medio_pago, numero_comprobante, observaciones } = data;

        // Start transaction
        const processPayment = db.transaction(() => {
            // Get current obligation state
            const obligacion = db.prepare(`
        SELECT * FROM obligaciones_pago WHERE id_obligacion = ?
      `).get(id_obligacion) as any;

            if (!obligacion) {
                throw new Error('Obligación no encontrada');
            }

            if (obligacion.monto_pendiente < monto) {
                throw new Error('El monto excede la deuda pendiente');
            }

            // Create pago record
            const idPago = generateId('PAG');
            db.prepare(`
        INSERT INTO pagos (
          id_pago, id_obligacion, monto, fecha_pago,
          medio_pago, numero_comprobante, observaciones, estado
        ) VALUES (?, ?, ?, date('now'), ?, ?, ?, 'COMPLETADO')
      `).run(
                idPago,
                id_obligacion,
                monto,
                medio_pago,
                numero_comprobante || null,
                observaciones || null
            );

            // Update obligation
            const newPagado = obligacion.monto_pagado + monto;
            const newPendiente = obligacion.monto_pendiente - monto;
            let newEstado = obligacion.estado;

            if (newPendiente <= 0) {
                newEstado = 'PAGADO';
            } else if (newPagado > 0) {
                newEstado = 'PARCIAL';
            }

            db.prepare(`
        UPDATE obligaciones_pago SET
          monto_pagado = ?,
          monto_pendiente = ?,
          estado = ?
        WHERE id_obligacion = ?
      `).run(newPagado, newPendiente, newEstado, id_obligacion);

            return { idPago, newEstado };
        });

        const result = processPayment();

        return NextResponse.json(result, { status: 201 });
    } catch (error: any) {
        console.error('Error registering pago:', error);
        return NextResponse.json(
            { error: error.message || 'Error al registrar pago' },
            { status: 500 }
        );
    }
}
