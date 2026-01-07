const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'sgai.db');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

console.log('🌱 Seeding database with demo data...\n');

// Helper to generate IDs
function generateId(prefix) {
  const row = db.prepare('SELECT ultimo_valor FROM secuencias WHERE tabla = ?').get(prefix);
  let newValue;

  if (row) {
    newValue = row.ultimo_valor + 1;
    db.prepare('UPDATE secuencias SET ultimo_valor = ? WHERE tabla = ?').run(newValue, prefix);
  } else {
    newValue = 1;
    db.prepare('INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES (?, ?, 1)').run(prefix, prefix);
  }

  return `${prefix}-${String(newValue).padStart(4, '0')}`;
}

// Create admin user
const adminPasswordHash = bcrypt.hashSync('admin123', 10);
const adminUserId = generateId('USU');

db.prepare(`
  INSERT OR IGNORE INTO usuarios (id_usuario, username, password_hash, id_rol, estado)
  VALUES (?, 'admin', ?, 'ROL-0001', 'ACTIVO')
`).run(adminUserId, adminPasswordHash);

console.log('✅ Admin user created: admin / admin123');

// Create some sample personas and estudiantes
const sampleStudents = [
  { nombres: 'María', apellidos: 'García López', dni: '12345678', genero: 'F', fecha_nacimiento: '2010-05-15' },
  { nombres: 'Juan Carlos', apellidos: 'Rodríguez Pérez', dni: '23456789', genero: 'M', fecha_nacimiento: '2009-11-20' },
  { nombres: 'Ana Lucía', apellidos: 'Martínez Silva', dni: '34567890', genero: 'F', fecha_nacimiento: '2010-03-08' },
  { nombres: 'Pedro', apellidos: 'Sánchez Torres', dni: '45678901', genero: 'M', fecha_nacimiento: '2011-07-22' },
  { nombres: 'Laura', apellidos: 'Fernández Ruiz', dni: '56789012', genero: 'F', fecha_nacimiento: '2010-09-14' },
];

for (const student of sampleStudents) {
  const personaId = generateId('PER');
  const estudianteId = generateId('EST');
  const codigoEstudiante = `EST-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

  db.prepare(`
    INSERT INTO personas (id_persona, dni, tipo_documento, numero_documento, apellidos, nombres, fecha_nacimiento, genero)
    VALUES (?, ?, 'DNI', ?, ?, ?, ?, ?)
  `).run(personaId, student.dni, student.dni, student.apellidos, student.nombres, student.fecha_nacimiento, student.genero);

  db.prepare(`
    INSERT INTO estudiantes (id_estudiante, id_persona, codigo_estudiante, fecha_ingreso, es_internacional)
    VALUES (?, ?, ?, date('now'), 0)
  `).run(estudianteId, personaId, codigoEstudiante);

  console.log(`✅ Student created: ${student.nombres} ${student.apellidos}`);
}

// Create sample docentes
const sampleDocentes = [
  { nombres: 'Carlos', apellidos: 'Mendoza Quispe', dni: '40123456', especialidad: 'Matemática' },
  { nombres: 'Rosa', apellidos: 'Paredes Chávez', dni: '40234567', especialidad: 'Comunicación' },
  { nombres: 'Luis', apellidos: 'Vargas Huamán', dni: '40345678', especialidad: 'Ciencias' },
];

for (const docente of sampleDocentes) {
  const personaId = generateId('PER');
  const docenteId = generateId('DOC');
  const codigoDocente = `DOC-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

  db.prepare(`
    INSERT INTO personas (id_persona, dni, tipo_documento, numero_documento, apellidos, nombres, genero)
    VALUES (?, ?, 'DNI', ?, ?, ?, 'M')
  `).run(personaId, docente.dni, docente.dni, docente.apellidos, docente.nombres);

  db.prepare(`
    INSERT INTO docentes (id_docente, id_persona, codigo_docente, especialidad)
    VALUES (?, ?, ?, ?)
  `).run(docenteId, personaId, codigoDocente, docente.especialidad);

  console.log(`✅ Teacher created: ${docente.nombres} ${docente.apellidos}`);
}

// Create sample cursos
const sampleCursos = [
  { nombre: 'Aritmética', id_area: 'ARE-0001' },
  { nombre: 'Álgebra', id_area: 'ARE-0001' },
  { nombre: 'Geometría', id_area: 'ARE-0001' },
  { nombre: 'Lectura', id_area: 'ARE-0002' },
  { nombre: 'Redacción', id_area: 'ARE-0002' },
  { nombre: 'Biología', id_area: 'ARE-0003' },
  { nombre: 'Química', id_area: 'ARE-0003' },
  { nombre: 'Inglés', id_area: 'ARE-0004' },
];

for (const curso of sampleCursos) {
  const cursoId = generateId('CUR');
  db.prepare(`
    INSERT INTO cursos (id_curso, id_area, nombre, horas_semanales)
    VALUES (?, ?, ?, 3)
  `).run(cursoId, curso.id_area, curso.nombre);

  console.log(`✅ Course created: ${curso.nombre}`);
}

// Create año escolar
const anoId = generateId('ANO');
db.prepare(`
  INSERT INTO anos_escolares (id_ano_escolar, nombre, fecha_inicio, fecha_fin, estado)
  VALUES (?, '2024', '2024-03-01', '2024-12-15', 'EN_CURSO')
`).run(anoId);

console.log('✅ School year 2024 created');

// Create grados
const grados = [
  { nombre: '1° Primaria', id_nivel: 'NIV-0002', orden: 1 },
  { nombre: '2° Primaria', id_nivel: 'NIV-0002', orden: 2 },
  { nombre: '3° Primaria', id_nivel: 'NIV-0002', orden: 3 },
  { nombre: '1° Secundaria', id_nivel: 'NIV-0003', orden: 1 },
  { nombre: '2° Secundaria', id_nivel: 'NIV-0003', orden: 2 },
];

for (const grado of grados) {
  const gradoId = generateId('GRA');
  db.prepare(`
    INSERT INTO grados (id_grado, id_nivel, nombre, orden)
    VALUES (?, ?, ?, ?)
  `).run(gradoId, grado.id_nivel, grado.nombre, grado.orden);

  console.log(`✅ Grade created: ${grado.nombre}`);
}

// Get created grados for secciones
const createdGrados = db.prepare('SELECT id_grado, nombre FROM grados ORDER BY id_grado').all();
const createdAno = db.prepare("SELECT id_ano_escolar FROM anos_escolares WHERE estado = 'EN_CURSO'").get();

// Create secciones for each grado
const seccionesCodigos = ['A', 'B'];
for (const grado of createdGrados) {
  for (const codigo of seccionesCodigos) {
    const seccionId = generateId('SEC');
    db.prepare(`
      INSERT INTO secciones (id_seccion, id_grado, id_ano_escolar, codigo, capacidad_maxima, estado)
      VALUES (?, ?, ?, ?, 30, 'ACTIVA')
    `).run(seccionId, grado.id_grado, createdAno.id_ano_escolar, codigo);
  }
  console.log(`✅ Sections A, B created for: ${grado.nombre}`);
}

// Create matriculas for students
const createdStudents = db.prepare('SELECT id_estudiante FROM estudiantes').all();
const createdSections = db.prepare(`
  SELECT s.id_seccion, g.nombre as grado_nombre 
  FROM secciones s 
  JOIN grados g ON s.id_grado = g.id_grado 
  WHERE s.codigo = 'A' 
  ORDER BY g.orden
`).all();

// Distribute students across sections
let sectionIndex = 0;
for (const student of createdStudents) {
  const section = createdSections[sectionIndex % createdSections.length];
  const matriculaId = generateId('MAT');

  db.prepare(`
    INSERT INTO matriculas (id_matricula, id_estudiante, id_seccion, fecha_matricula, estado)
    VALUES (?, ?, ?, date('now'), 'ACTIVA')
  `).run(matriculaId, student.id_estudiante, section.id_seccion);

  // Update student status
  db.prepare(`UPDATE estudiantes SET estado = 'MATRICULADO' WHERE id_estudiante = ?`).run(student.id_estudiante);

  sectionIndex++;
}
console.log(`✅ ${createdStudents.length} students enrolled in sections`);

// Create ambientes
const ambientes = [
  { nombre: 'Aula 101', tipo: 'AULA', capacidad: 30 },
  { nombre: 'Aula 102', tipo: 'AULA', capacidad: 30 },
  { nombre: 'Aula 103', tipo: 'AULA', capacidad: 30 },
  { nombre: 'Aula 201', tipo: 'AULA', capacidad: 30 },
  { nombre: 'Aula 202', tipo: 'AULA', capacidad: 30 },
  { nombre: 'Laboratorio de Ciencias', tipo: 'LABORATORIO', capacidad: 25 },
  { nombre: 'Laboratorio de Cómputo', tipo: 'LABORATORIO', capacidad: 25 },
  { nombre: 'Taller de Arte', tipo: 'TALLER', capacidad: 20 },
];

for (const ambiente of ambientes) {
  const ambienteId = generateId('AMB');
  db.prepare(`
    INSERT INTO ambientes (id_ambiente, nombre, tipo, capacidad, estado)
    VALUES (?, ?, ?, ?, 'DISPONIBLE')
  `).run(ambienteId, ambiente.nombre, ambiente.tipo, ambiente.capacidad);

  console.log(`✅ Ambiente created: ${ambiente.nombre}`);
}

// Create payment concepts
const conceptos = [
  { nombre: 'Matrícula 2024', monto_base: 300.00 },
  { nombre: 'Mensualidad Marzo', monto_base: 450.00 },
  { nombre: 'Mensualidad Abril', monto_base: 450.00 },
  { nombre: 'Derecho de Examen', monto_base: 50.00 },
  { nombre: 'Certificado de Estudios', monto_base: 25.00 },
];

for (const concepto of conceptos) {
  const conceptoId = generateId('CON');
  db.prepare(`
    INSERT INTO conceptos_pago (id_concepto, nombre, tipo, monto_base)
    VALUES (?, ?, 'OTROS', ?)
  `).run(conceptoId, concepto.nombre, concepto.monto_base);
  console.log(`✅ Payment concept created: ${concepto.nombre}`);
}

db.close();

console.log('\n🎉 Database seeded successfully!\n');
console.log('📋 Login credentials:');
console.log('   Username: admin');
console.log('   Password: admin123\n');
