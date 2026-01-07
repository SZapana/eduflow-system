const db = require('better-sqlite3')('database/sgai.db');

console.log('Migrating obligaciones_pago table (Part 2)...');

try {
    // Add monto_pagado
    try {
        db.prepare('ALTER TABLE obligaciones_pago ADD COLUMN monto_pagado REAL DEFAULT 0').run();
        console.log('Added monto_pagado column.');
    } catch (e) {
        if (!e.message.includes('duplicate column')) console.error(e.message);
    }

    console.log('Migration completed.');

    // Verify columns
    const columns = db.prepare("PRAGMA table_info(obligaciones_pago)").all();
    console.log('Final columns:', columns.map(c => c.name));

} catch (error) {
    console.error('Migration failed:', error);
}
