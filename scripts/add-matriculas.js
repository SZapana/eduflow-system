// Script to add matriculas to existing students
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'sgai.db');
const db = new Database(dbPath);

console.log('🔧 Adding matriculas to existing students...\n');

// Get the secuencia current value for matriculas
let secuencia = db.prepare("SELECT ultimo_valor FROM secuencias WHERE tabla = 'matriculas'").get();
if (!secuencia) {
    db.prepare("INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('matriculas', 'MAT', 0)").run();
    secuencia = { ultimo_valor: 0 };
}

function generateId() {
    const nuevoValor = secuencia.ultimo_valor + 1;
    db.prepare("UPDATE secuencias SET ultimo_valor = ? WHERE tabla = 'matriculas'").run(nuevoValor);
    secuencia.ultimo_valor = nuevoValor;
    return `MAT-${String(nuevoValor).padStart(4, '0')}`;
}

// Get students without active matricula
const studentsWithoutMatricula = db.prepare(`
  SELECT e.id_estudiante, e.codigo_estudiante
  FROM estudiantes e
  WHERE NOT EXISTS (
    SELECT 1 FROM matriculas m WHERE m.id_estudiante = e.id_estudiante AND m.estado = 'ACTIVA'
  )
`).all();

console.log(`Found ${studentsWithoutMatricula.length} students without matricula`);

// Get available sections
const sections = db.prepare(`
  SELECT s.id_seccion, g.nombre as grado_nombre, s.codigo
  FROM secciones s 
  JOIN grados g ON s.id_grado = g.id_grado 
  WHERE s.estado = 'ACTIVA'
  ORDER BY g.orden, s.codigo
`).all();

console.log(`Found ${sections.length} sections available`);

if (sections.length === 0) {
    console.log('No sections found. Cannot create matriculas.');
    process.exit(1);
}

// Create matriculas
let created = 0;
for (let i = 0; i < studentsWithoutMatricula.length; i++) {
    const student = studentsWithoutMatricula[i];
    const section = sections[i % sections.length];
    const matriculaId = generateId();

    try {
        db.prepare(`
      INSERT INTO matriculas (id_matricula, id_estudiante, id_seccion, fecha_matricula, estado)
      VALUES (?, ?, ?, date('now'), 'ACTIVA')
    `).run(matriculaId, student.id_estudiante, section.id_seccion);

        db.prepare(`UPDATE estudiantes SET estado = 'MATRICULADO' WHERE id_estudiante = ?`).run(student.id_estudiante);

        console.log(`✅ ${student.codigo_estudiante} -> ${section.grado_nombre}-${section.codigo}`);
        created++;
    } catch (err) {
        console.log(`❌ Error with ${student.codigo_estudiante}: ${err.message}`);
    }
}

db.close();
console.log(`\n🎉 Created ${created} matriculas successfully!`);
