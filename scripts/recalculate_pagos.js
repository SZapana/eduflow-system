const db = require('better-sqlite3')('database/sgai.db');

console.log('Recalculating monto_pagado from pagos table...');

try {
    // Get all obligations
    const obligaciones = db.prepare('SELECT id_obligacion, monto_original FROM obligaciones_pago').all();

    let updatedCount = 0;

    for (const ob of obligaciones) {
        // Sum payments for this obligation
        const sumResult = db.prepare('SELECT SUM(monto) as total_pagado FROM pagos WHERE id_obligacion = ?').get(ob.id_obligacion);
        const totalPagado = sumResult.total_pagado || 0;

        if (totalPagado > 0) {
            // Update obligation
            const nuevoPendiente = ob.monto_original - totalPagado;
            let nuevoEstado = nuevoPendiente <= 0 ? 'PAGADO' : 'PARCIAL';

            // Safety check for negative pending
            if (nuevoPendiente < 0) console.warn(`Warning: Obligation ${ob.id_obligacion} has negative pending amount.`);

            db.prepare(`
                UPDATE obligaciones_pago 
                SET monto_pagado = ?, 
                    monto_pendiente = ?,
                    estado = ?
                WHERE id_obligacion = ?
            `).run(totalPagado, nuevoPendiente, nuevoEstado, ob.id_obligacion);

            updatedCount++;
        }
    }

    console.log(`Recalculation completed. Updated ${updatedCount} obligations.`);

} catch (error) {
    console.error('Recalculation failed:', error);
}
