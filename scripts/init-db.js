const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'sgai.db');
const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');

// Ensure database directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Create database and run schema
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(schemaPath, 'utf8');

// Split by semicolon and execute each statement
const statements = schema.split(';').filter(s => s.trim());

console.log('🚀 Initializing SGAI Database...\n');

let successCount = 0;
let errorCount = 0;

for (const statement of statements) {
    const trimmed = statement.trim();
    if (trimmed) {
        try {
            db.exec(trimmed);
            successCount++;
        } catch (err) {
            // Ignore "already exists" errors for idempotency
            if (!err.message.includes('already exists')) {
                console.error(`❌ Error: ${err.message}`);
                errorCount++;
            }
        }
    }
}

db.close();

console.log(`\n✅ Database initialized successfully!`);
console.log(`   📊 Statements executed: ${successCount}`);
console.log(`   📁 Database path: ${dbPath}`);
console.log(`\n🎉 SGAI is ready for development!\n`);
