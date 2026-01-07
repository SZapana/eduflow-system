const path = require('path');
const dbPath = path.join(process.cwd(), 'database', 'sgai.db');
const db = require('better-sqlite3')(dbPath);

console.log('--- DIAGNOSTIC START ---');

// Check SECCIONES columns
console.log('\nChecking SECCIONES table columns:');
const columns = db.prepare("PRAGMA table_info(secciones)").all();
const hasCapacidad = columns.some(c => c.name === 'capacidad');
const hasCapacidadMaxima = columns.some(c => c.name === 'capacidad_maxima');

console.log(`- 'capacidad' exists: ${hasCapacidad}`);
console.log(`- 'capacidad_maxima' exists: ${hasCapacidadMaxima}`);
console.log('Columns:', columns.map(c => c.name).join(', '));

// Check MATRICULAS constraint
console.log('\nChecking MATRICULAS table definition:');
const matriculasDef = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='matriculas'").get();
console.log(matriculasDef ? matriculasDef.sql : 'Table definition not found');

console.log('--- DIAGNOSTIC END ---');
