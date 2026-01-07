const db = require('better-sqlite3')('database/sgai.db');

const validStudent = db.prepare(`
    SELECT p.numero_documento, p.nombres, p.apellidos 
    FROM estudiantes e 
    JOIN personas p ON e.id_persona = p.id_persona 
    LIMIT 1
`).get();

console.log('Valid Student for Testing:', validStudent);
