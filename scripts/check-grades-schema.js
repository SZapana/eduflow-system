const path = require('path');
const dbPath = path.join(process.cwd(), 'database', 'sgai.db');
const db = require('better-sqlite3')(dbPath);

console.log('--- SCHEMA CHECK CHECK ---');

const tables = ['evaluaciones', 'calificaciones', 'cursos', 'periodos_academicos'];

tables.forEach(table => {
    console.log(`\nTable: ${table}`);
    const columns = db.prepare(`PRAGMA table_info(${table})`).all();
    console.log(columns.map(c => `${c.name} (${c.type})`).join(', '));
});
