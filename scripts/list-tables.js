const path = require('path');
const dbPath = path.join(process.cwd(), 'database', 'sgai.db');
const db = require('better-sqlite3')(dbPath);

console.log('--- TABLES LIST ---');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log(tables.map(t => t.name).join(', '));
