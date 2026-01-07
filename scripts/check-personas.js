const path = require('path');
const dbPath = path.join(process.cwd(), 'database', 'sgai.db');
const db = require('better-sqlite3')(dbPath);

console.log(`Checking database at: ${dbPath}`);

try {
    // 1. Check if table exists
    const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='personas'").get();
    if (!tableExists) {
        console.error('ERROR: Tabla personas no existe en la BD.');
        process.exit(1);
    }

    // 2. Count records
    const count = db.prepare('SELECT COUNT(*) as count FROM personas').get();
    console.log('Total personas:', count.count);

    // 3. Check available countries
    const countries = db.prepare("SELECT * FROM paises LIMIT 10").all();
    console.log('\nPaíses disponibles:');
    console.table(countries);

} catch (err) {
    console.error('Error detallado:', err);
}
