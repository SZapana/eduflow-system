const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join('D:\\GIT_LAB\\sistema-academico', 'sga.db');
const db = new Database(dbPath, { readonly: true });

console.log('--- DEBUGGING STUDENT DATA ---');

// 1. Find a student with matricula
const student = db.prepare(`
    SELECT e.id_estudiante, p.nombres, p.apellidos 
    FROM estudiantes e 
    JOIN personas p ON e.id_persona = p.id_persona 
    LIMIT 1
`).get();

if (!student) {
    console.log('No students found!');
    process.exit();
}

console.log(`Student: ${student.nombres} ${student.apellidos} (ID: ${student.id_estudiante})`);

// 2. Check Matricula & Section
const matriculas = db.prepare(`
    SELECT m.id_matricula, m.estado as mat_estado, s.id_seccion, s.codigo as sec_codigo, s.id_ano_escolar
    FROM matriculas m
    JOIN secciones s ON m.id_seccion = s.id_seccion
    WHERE m.id_estudiante = ?
`).all(student.id_estudiante);

console.log('Matriculas found:', matriculas.length);
matriculas.forEach(m => {
    console.log(` - Mat: ${m.mat_estado}, Sec: ${m.sec_codigo} (ID: ${m.id_seccion}), Ano: ${m.id_ano_escolar}`);

    // 3. Check Horario for this Section
    const horarios = db.prepare(`
        SELECT id_horario_base, estado, descripcion 
        FROM horarios_base 
        WHERE id_seccion = ?
    `).all(m.id_seccion);

    console.log(`   > Horarios Base found for section ${m.sec_codigo}:`, horarios.length);
    horarios.forEach(h => console.log(`     - [${h.estado}] ${h.descripcion} (ID: ${h.id_horario_base})`));
});

// 4. Check Asistencia
const asistencias = db.prepare(`
    SELECT count(*) as count FROM asistencia WHERE id_estudiante = ?
`).get(student.id_estudiante);
console.log('Asistencia Records (Raw):', asistencias.count);

// 5. Check Calificaciones
const notas = db.prepare(`
    SELECT count(*) as count FROM calificaciones WHERE id_estudiante = ?
`).get(student.id_estudiante);
console.log('Calificaciones Records (Raw):', notas.count);

db.close();
