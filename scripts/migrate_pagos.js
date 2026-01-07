const db = require('better-sqlite3')('database/sgai.db');

console.log('Migrating obligaciones_pago table...');

try {
    // Add id_ano_escolar
    try {
        db.prepare('ALTER TABLE obligaciones_pago ADD COLUMN id_ano_escolar TEXT').run();
        console.log('Added id_ano_escolar column.');
    } catch (e) {
        if (!e.message.includes('duplicate column')) console.error(e.message);
    }

    // Add mes
    try {
        db.prepare('ALTER TABLE obligaciones_pago ADD COLUMN mes INTEGER').run();
        console.log('Added mes column.');
    } catch (e) {
        if (!e.message.includes('duplicate column')) console.error(e.message);
    }

    // Check if monto_total needs to be aliased or handled. The schema has monto_original.
    // We will stick to the schema name 'monto_original' in our code updates, so no DB change needed for that, 
    // unless we want to rename it. Let's keep existing schema field 'monto_original'.

    console.log('Migration completed.');

    // Verify columns
    const columns = db.prepare("PRAGMA table_info(obligaciones_pago)").all();
    console.log('Final columns:', columns.map(c => c.name));

} catch (error) {
    console.error('Migration failed:', error);
}
