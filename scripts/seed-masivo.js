// ============================================
// SCRIPT DE INSERCIÓN MASIVA - SGAI
// 1000+ personas, 3 secciones por grado, 25-30 estudiantes por sección
// ============================================

const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'database', 'sgai.db');
const db = new Database(dbPath);

console.log('🚀 INSERCIÓN MASIVA DE DATOS - SGAI\n');
console.log('='.repeat(50));

// ============================================
// UTILIDADES
// ============================================
const secuencias = {};

function generateId(tabla) {
    if (!secuencias[tabla]) {
        const row = db.prepare('SELECT ultimo_valor FROM secuencias WHERE tabla = ?').get(tabla);
        secuencias[tabla] = row ? row.ultimo_valor : 0;
    }
    secuencias[tabla]++;
    db.prepare('UPDATE secuencias SET ultimo_valor = ? WHERE tabla = ?').run(secuencias[tabla], tabla);
    return `${tabla}-${String(secuencias[tabla]).padStart(4, '0')}`;
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const date = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
    return date.toISOString().split('T')[0];
}

function randomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// ============================================
// DATOS PERUANOS REALISTAS
// ============================================
const NOMBRES_MASCULINOS = [
    'Carlos', 'Luis', 'José', 'Miguel', 'Juan', 'Pedro', 'Antonio', 'Francisco', 'Diego', 'Alejandro',
    'David', 'Ricardo', 'Eduardo', 'Jorge', 'Fernando', 'Mario', 'Andrés', 'Sergio', 'Pablo', 'Raúl',
    'Héctor', 'Oscar', 'Manuel', 'Roberto', 'Daniel', 'Marco', 'Julio', 'César', 'Víctor', 'Gabriel',
    'Arturo', 'Alfredo', 'Gustavo', 'Enrique', 'Alberto', 'Rodrigo', 'Felipe', 'Javier', 'Gonzalo', 'Martín'
];

const NOMBRES_FEMENINOS = [
    'María', 'Ana', 'Rosa', 'Carmen', 'Lucía', 'Patricia', 'Sandra', 'Elena', 'Mónica', 'Claudia',
    'Julia', 'Sofía', 'Valentina', 'Isabella', 'Camila', 'Fernanda', 'Gabriela', 'Andrea', 'Daniela', 'Paola',
    'Laura', 'Carolina', 'Diana', 'Natalia', 'Alejandra', 'Beatriz', 'Teresa', 'Rocío', 'Silvia', 'Angela',
    'Victoria', 'Mariana', 'Adriana', 'Verónica', 'Lorena', 'Cecilia', 'Susana', 'Martha', 'Gloria', 'Luz'
];

const APELLIDOS = [
    'García', 'Rodríguez', 'Martínez', 'López', 'Gonzáles', 'Hernández', 'Pérez', 'Sánchez', 'Ramírez', 'Torres',
    'Flores', 'Rivera', 'Gómez', 'Díaz', 'Vargas', 'Rojas', 'Castro', 'Morales', 'Ortiz', 'Jiménez',
    'Romero', 'Mendoza', 'Quispe', 'Mamani', 'Huamán', 'Condori', 'Ccama', 'Chávez', 'Paredes', 'Vásquez',
    'Fernández', 'Ruiz', 'Espinoza', 'Medina', 'Cruz', 'Álvarez', 'Castro', 'Herrera', 'Reyes', 'Delgado',
    'Ramos', 'Salazar', 'Aguilar', 'Silva', 'Muñoz', 'Mejía', 'Ochoa', 'Villanueva', 'Castillo', 'Núñez'
];

const OCUPACIONES = [
    'Ingeniero', 'Médico', 'Abogado', 'Contador', 'Profesor', 'Comerciante', 'Agricultor', 'Empresario',
    'Técnico', 'Arquitecto', 'Enfermera', 'Secretaria', 'Administrador', 'Economista', 'Psicólogo',
    'Electricista', 'Mecánico', 'Chofer', 'Policía', 'Militar', 'Ama de casa', 'Vendedor', 'Chef'
];

const ESPECIALIDADES_DOCENTES = [
    'Matemática', 'Comunicación', 'Ciencias Naturales', 'Ciencias Sociales', 'Inglés',
    'Educación Física', 'Arte', 'Computación', 'Religión', 'Tutoría', 'Música'
];

const PARENTESCOS = ['Padre', 'Madre', 'Abuelo', 'Abuela', 'Tío', 'Tía', 'Hermano mayor', 'Tutor legal'];

// ============================================
// LIMPIEZA DE DATOS EXISTENTES
// ============================================
console.log('\n📦 Limpiando datos existentes...');

const tablesToClear = [
    'pagos', 'obligaciones_pago', 'calificaciones', 'asistencia', 'detalle_horario', 'horarios_base',
    'matriculas', 'estudiante_apoderado', 'informacion_migratoria',
    'estudiantes', 'docentes', 'apoderados', 'usuarios', 'personas',
    'secciones', 'grados', 'evaluaciones', 'periodos_academicos', 'cursos', 'curso_grado', 'ambientes',
    'anos_escolares'
];

for (const table of tablesToClear) {
    try {
        db.prepare(`DELETE FROM ${table}`).run();
    } catch (e) {
        // Ignore errors for tables that don't exist or have FK constraints
    }
}

// Reset sequences
db.prepare("UPDATE secuencias SET ultimo_valor = 0 WHERE tabla NOT IN ('PAIS', 'NIV', 'AREA', 'DIA', 'HORA', 'ROL', 'CON')").run();
Object.keys(secuencias).forEach(k => delete secuencias[k]);

console.log('✅ Datos limpiados');

// ============================================
// 1. ESTRUCTURA ACADÉMICA COMPLETA
// ============================================
console.log('\n📚 Configurando estructura académica...');

// Año escolar actual
const anoEscolarId = generateId('ANO');
db.prepare(`
    INSERT INTO anos_escolares (id_ano_escolar, nombre, fecha_inicio, fecha_fin, estado)
    VALUES (?, '2024', '2024-03-01', '2024-12-15', 'EN_CURSO')
`).run(anoEscolarId);
console.log('  ✅ Año escolar 2024 creado');

// Periodos académicos (4 bimestres)
const periodos = [];
const bimestres = [
    { num: 1, nombre: 'Primer Bimestre', inicio: '2024-03-01', fin: '2024-05-10' },
    { num: 2, nombre: 'Segundo Bimestre', inicio: '2024-05-13', fin: '2024-07-26' },
    { num: 3, nombre: 'Tercer Bimestre', inicio: '2024-08-12', fin: '2024-10-11' },
    { num: 4, nombre: 'Cuarto Bimestre', inicio: '2024-10-14', fin: '2024-12-13' }
];

for (const b of bimestres) {
    const periodoId = generateId('PER_AC');
    db.prepare(`
        INSERT INTO periodos_academicos (id_periodo, id_ano_escolar, numero_periodo, nombre, fecha_inicio, fecha_fin)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(periodoId, anoEscolarId, b.num, b.nombre, b.inicio, b.fin);
    periodos.push(periodoId);
}
console.log('  ✅ 4 periodos académicos creados');

// Grados para cada nivel (obtenemos los niveles existentes)
const niveles = db.prepare('SELECT * FROM niveles_educativos ORDER BY orden').all();
console.log(`  ℹ️ Niveles encontrados: ${niveles.map(n => n.nombre).join(', ')}`);

const gradosCreados = [];
const gradosConfig = {
    'NIV-0001': [ // Inicial
        { nombre: '3 años', orden: 1 },
        { nombre: '4 años', orden: 2 },
        { nombre: '5 años', orden: 3 }
    ],
    'NIV-0002': [ // Primaria
        { nombre: '1° Primaria', orden: 1 },
        { nombre: '2° Primaria', orden: 2 },
        { nombre: '3° Primaria', orden: 3 },
        { nombre: '4° Primaria', orden: 4 },
        { nombre: '5° Primaria', orden: 5 },
        { nombre: '6° Primaria', orden: 6 }
    ],
    'NIV-0003': [ // Secundaria
        { nombre: '1° Secundaria', orden: 1 },
        { nombre: '2° Secundaria', orden: 2 },
        { nombre: '3° Secundaria', orden: 3 },
        { nombre: '4° Secundaria', orden: 4 },
        { nombre: '5° Secundaria', orden: 5 }
    ]
};

for (const nivelId of Object.keys(gradosConfig)) {
    for (const grado of gradosConfig[nivelId]) {
        const gradoId = generateId('GRA');
        db.prepare(`INSERT INTO grados (id_grado, id_nivel, nombre, orden) VALUES (?, ?, ?, ?)`).run(
            gradoId, nivelId, grado.nombre, grado.orden
        );
        gradosCreados.push({ id: gradoId, nombre: grado.nombre, nivel: nivelId });
    }
}
console.log(`  ✅ ${gradosCreados.length} grados creados`);

// Secciones: 3 por grado (A, B, C)
const seccionesCreadas = [];
const codigosSecciones = ['A', 'B', 'C'];

for (const grado of gradosCreados) {
    for (const codigo of codigosSecciones) {
        const seccionId = generateId('SEC');
        const capacidad = randomInt(25, 30);
        db.prepare(`
            INSERT INTO secciones (id_seccion, id_grado, id_ano_escolar, codigo, capacidad_maxima, estado)
            VALUES (?, ?, ?, ?, ?, 'ACTIVA')
        `).run(seccionId, grado.id, anoEscolarId, codigo, capacidad);
        seccionesCreadas.push({ id: seccionId, gradoId: grado.id, gradoNombre: grado.nombre, codigo, capacidad });
    }
}
console.log(`  ✅ ${seccionesCreadas.length} secciones creadas (3 por grado)`);

// Ambientes (aulas y laboratorios)
const ambientesCreados = [];
for (let piso = 1; piso <= 3; piso++) {
    for (let num = 1; num <= 8; num++) {
        const ambienteId = generateId('AMB');
        db.prepare(`
            INSERT INTO ambientes (id_ambiente, nombre, tipo, capacidad, estado)
            VALUES (?, ?, 'AULA', 30, 'DISPONIBLE')
        `).run(ambienteId, `Aula ${piso}0${num}`);
        ambientesCreados.push(ambienteId);
    }
}

// Laboratorios
const labs = ['Laboratorio de Ciencias', 'Laboratorio de Cómputo 1', 'Laboratorio de Cómputo 2', 'Taller de Arte', 'Sala de Música'];
for (const lab of labs) {
    const ambienteId = generateId('AMB');
    db.prepare(`INSERT INTO ambientes (id_ambiente, nombre, tipo, capacidad, estado) VALUES (?, ?, 'LABORATORIO', 25, 'DISPONIBLE')`).run(ambienteId, lab);
    ambientesCreados.push(ambienteId);
}
console.log(`  ✅ ${ambientesCreados.length} ambientes creados`);

// Cursos (obtenemos las áreas existentes - IDs reales: ARE-0001 a ARE-0006)
const areas = db.prepare('SELECT * FROM areas_curriculares').all();
const cursosConfig = {
    'ARE-0001': ['Matemática Básica', 'Aritmética', 'Álgebra', 'Geometría', 'Estadística'],
    'ARE-0002': ['Comunicación', 'Redacción', 'Literatura', 'Comprensión Lectora'],
    'ARE-0003': ['Ciencias Naturales', 'Biología', 'Física', 'Química'],
    'ARE-0004': ['Inglés Básico', 'Inglés Intermedio', 'Conversación'],
    'ARE-0005': ['Educación Física', 'Deportes', 'Gimnasia'],
    'ARE-0006': ['Dibujo y Pintura', 'Música', 'Teatro', 'Danza']
};

const cursosCreados = [];
for (const [areaId, cursos] of Object.entries(cursosConfig)) {
    for (const nombre of cursos) {
        const cursoId = generateId('CUR');
        db.prepare(`INSERT INTO cursos (id_curso, id_area, nombre, horas_semanales) VALUES (?, ?, ?, ?)`).run(
            cursoId, areaId, nombre, randomInt(2, 5)
        );
        cursosCreados.push(cursoId);
    }
}
console.log(`  ✅ ${cursosCreados.length} cursos creados`);

// Conceptos de pago
const conceptosPago = [
    { nombre: 'Matrícula 2024', tipo: 'MATRICULA', monto: 350 },
    { nombre: 'Pensión Marzo', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Abril', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Mayo', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Junio', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Julio', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Agosto', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Setiembre', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Octubre', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Noviembre', tipo: 'PENSION', monto: 450 },
    { nombre: 'Pensión Diciembre', tipo: 'PENSION', monto: 450 },
    { nombre: 'Cuaderno de Control', tipo: 'OTROS', monto: 15 },
    { nombre: 'Certificado de Estudios', tipo: 'OTROS', monto: 30 },
    { nombre: 'Constancia de Notas', tipo: 'OTROS', monto: 20 }
];

const conceptosIds = [];
for (const c of conceptosPago) {
    try {
        const conceptoId = generateId('CON');
        db.prepare(`INSERT INTO conceptos_pago (id_concepto, nombre, tipo, monto_base) VALUES (?, ?, ?, ?)`).run(
            conceptoId, c.nombre, c.tipo, c.monto
        );
        conceptosIds.push({ id: conceptoId, ...c });
    } catch (e) {
        // Ignore duplicates
    }
}
console.log(`  ✅ ${conceptosIds.length} conceptos de pago creados`);

// ============================================
// 2. CREACIÓN DE 1000+ PERSONAS
// ============================================
console.log('\n👥 Creando 1000+ personas...');

const personasCreadas = [];
let dniCounter = 70000000;

function crearPersona(genero) {
    const personaId = generateId('PER');
    const nombre = genero === 'M' ? randomElement(NOMBRES_MASCULINOS) : randomElement(NOMBRES_FEMENINOS);
    const apellidoPaterno = randomElement(APELLIDOS);
    const apellidoMaterno = randomElement(APELLIDOS);
    const dni = String(dniCounter++);
    const fechaNac = randomDate('1960-01-01', '2018-12-31');
    const email = `${nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}${randomInt(1, 999)}@email.com`;
    const telefono = `9${randomInt(10000000, 99999999)}`;

    db.prepare(`
        INSERT INTO personas (id_persona, dni, tipo_documento, numero_documento, id_pais, apellidos, nombres, fecha_nacimiento, genero, telefono, email, direccion, estado)
        VALUES (?, ?, 'DNI', ?, 'PAIS-0001', ?, ?, ?, ?, ?, ?, ?, 'ACTIVO')
    `).run(
        personaId, dni, dni, `${apellidoPaterno} ${apellidoMaterno}`, nombre, fechaNac, genero, telefono, email,
        `Calle ${randomInt(1, 200)} Nro ${randomInt(100, 999)}, Lima`
    );

    return {
        id: personaId, nombre, apellidos: `${apellidoPaterno} ${apellidoMaterno}`,
        genero, fechaNac, dni, email, telefono
    };
}

// Crear personas (1100 total: ~800 estudiantes, ~50 docentes, ~250 apoderados)
for (let i = 0; i < 1100; i++) {
    const genero = Math.random() > 0.5 ? 'M' : 'F';
    personasCreadas.push(crearPersona(genero));
    if ((i + 1) % 100 === 0) process.stdout.write(`\r  Creadas ${i + 1} personas...`);
}
console.log(`\n  ✅ ${personasCreadas.length} personas creadas`);

// ============================================
// 3. CREAR DOCENTES (50)
// ============================================
console.log('\n👨‍🏫 Creando docentes...');

const docentesCreados = [];
const personasParaDocentes = personasCreadas.splice(0, 50);

for (const persona of personasParaDocentes) {
    const docenteId = generateId('DOC');
    const codigo = `DOC-${randomInt(1000, 9999)}`;
    const especialidad = randomElement(ESPECIALIDADES_DOCENTES);

    db.prepare(`INSERT INTO docentes (id_docente, id_persona, codigo_docente, especialidad, estado) VALUES (?, ?, ?, ?, 'ACTIVO')`).run(
        docenteId, persona.id, codigo, especialidad
    );
    docentesCreados.push({ id: docenteId, personaId: persona.id, especialidad });
}
console.log(`  ✅ ${docentesCreados.length} docentes creados`);

// ============================================
// 4. CREAR APODERADOS (250)
// ============================================
console.log('\n👨‍👩‍👧 Creando apoderados...');

const apoderadosCreados = [];
const personasParaApoderados = personasCreadas.splice(0, 250);

for (const persona of personasParaApoderados) {
    const apoderadoId = generateId('APO');
    const parentesco = randomElement(PARENTESCOS);
    const ocupacion = randomElement(OCUPACIONES);

    db.prepare(`INSERT INTO apoderados (id_apoderado, id_persona, parentesco, ocupacion) VALUES (?, ?, ?, ?)`).run(
        apoderadoId, persona.id, parentesco, ocupacion
    );
    apoderadosCreados.push({ id: apoderadoId, personaId: persona.id });
}
console.log(`  ✅ ${apoderadosCreados.length} apoderados creados`);

// ============================================
// 5. CREAR ESTUDIANTES Y MATRICULARLOS
// ============================================
console.log('\n🎓 Creando estudiantes y matriculándolos...');

const estudiantesCreados = [];
const personasParaEstudiantes = personasCreadas; // Resto de personas
let codigoEstudianteCounter = 1;
let apoderadoIndex = 0;

for (const seccion of seccionesCreadas) {
    const cantidadEstudiantes = randomInt(25, Math.min(30, personasParaEstudiantes.length));

    for (let i = 0; i < cantidadEstudiantes && personasParaEstudiantes.length > 0; i++) {
        const persona = personasParaEstudiantes.shift();
        const estudianteId = generateId('EST');
        const codigo = `EST-2024-${String(codigoEstudianteCounter++).padStart(4, '0')}`;
        const esInternacional = Math.random() > 0.95 ? 1 : 0; // 5% internacionales

        db.prepare(`
            INSERT INTO estudiantes (id_estudiante, id_persona, codigo_estudiante, fecha_ingreso, es_internacional, estado)
            VALUES (?, ?, ?, ?, ?, 'MATRICULADO')
        `).run(estudianteId, persona.id, codigo, '2024-03-01', esInternacional);

        // Matricular
        const matriculaId = generateId('MAT');
        db.prepare(`INSERT INTO matriculas (id_matricula, id_estudiante, id_seccion, fecha_matricula, estado) VALUES (?, ?, ?, '2024-03-01', 'ACTIVA')`).run(
            matriculaId, estudianteId, seccion.id
        );

        // Asignar apoderado
        const apoderado = apoderadosCreados[apoderadoIndex % apoderadosCreados.length];
        const eaId = generateId('EA');
        db.prepare(`INSERT INTO estudiante_apoderado (id_estudiante_apoderado, id_estudiante, id_apoderado, es_principal) VALUES (?, ?, ?, 1)`).run(
            eaId, estudianteId, apoderado.id
        );

        // Crear obligaciones de pago para el estudiante
        const conceptoMatricula = conceptosIds.find(c => c.tipo === 'MATRICULA');
        if (conceptoMatricula) {
            const oblId = generateId('OBL');
            const pagado = Math.random() > 0.2; // 80% pagó matrícula
            db.prepare(`
                INSERT INTO obligaciones_pago (id_obligacion, id_estudiante, id_concepto, monto_original, monto_pendiente, fecha_vencimiento, estado)
                VALUES (?, ?, ?, ?, ?, '2024-03-15', ?)
            `).run(oblId, estudianteId, conceptoMatricula.id, conceptoMatricula.monto, pagado ? 0 : conceptoMatricula.monto, pagado ? 'PAGADO' : 'PENDIENTE');

            if (pagado) {
                const pagoId = generateId('PAG');
                db.prepare(`INSERT INTO pagos (id_pago, id_obligacion, monto, fecha_pago, metodo_pago) VALUES (?, ?, ?, '2024-03-01', ?)`).run(
                    pagoId, oblId, conceptoMatricula.monto, randomElement(['EFECTIVO', 'TRANSFERENCIA', 'TARJETA'])
                );
            }
        }

        estudiantesCreados.push({ id: estudianteId, personaId: persona.id, seccionId: seccion.id });
        apoderadoIndex++;
    }
}
console.log(`  ✅ ${estudiantesCreados.length} estudiantes creados y matriculados`);

// ============================================
// 6. CREAR USUARIO ADMIN
// ============================================
console.log('\n🔐 Creando usuario administrador...');

const adminHash = bcrypt.hashSync('admin123', 10);
try {
    db.prepare(`INSERT INTO usuarios (id_usuario, username, password_hash, id_rol, estado) VALUES (?, 'admin', ?, 'ROL-0001', 'ACTIVO')`).run(
        generateId('USU'), adminHash
    );
    console.log('  ✅ Usuario admin creado (admin / admin123)');
} catch (e) {
    console.log('  ⚠️ Usuario admin ya existe');
}

// ============================================
// 7. VERIFICACIÓN FINAL
// ============================================
console.log('\n📊 VERIFICACIÓN DE DATOS:');
console.log('='.repeat(50));

const verificaciones = [
    { tabla: 'personas', query: 'SELECT COUNT(*) as total FROM personas' },
    { tabla: 'estudiantes', query: 'SELECT COUNT(*) as total FROM estudiantes' },
    { tabla: 'docentes', query: 'SELECT COUNT(*) as total FROM docentes' },
    { tabla: 'apoderados', query: 'SELECT COUNT(*) as total FROM apoderados' },
    { tabla: 'grados', query: 'SELECT COUNT(*) as total FROM grados' },
    { tabla: 'secciones', query: 'SELECT COUNT(*) as total FROM secciones' },
    { tabla: 'matriculas', query: 'SELECT COUNT(*) as total FROM matriculas' },
    { tabla: 'cursos', query: 'SELECT COUNT(*) as total FROM cursos' },
    { tabla: 'ambientes', query: 'SELECT COUNT(*) as total FROM ambientes' },
    { tabla: 'obligaciones_pago', query: 'SELECT COUNT(*) as total FROM obligaciones_pago' },
    { tabla: 'pagos', query: 'SELECT COUNT(*) as total FROM pagos' },
    { tabla: 'estudiante_apoderado', query: 'SELECT COUNT(*) as total FROM estudiante_apoderado' }
];

for (const v of verificaciones) {
    const result = db.prepare(v.query).get();
    console.log(`  ${v.tabla.padEnd(20)} → ${result.total} registros`);
}

// Distribución por nivel
console.log('\n📈 DISTRIBUCIÓN POR NIVEL:');
const distNivel = db.prepare(`
    SELECT n.nombre, COUNT(DISTINCT m.id_estudiante) as total
    FROM niveles_educativos n
    LEFT JOIN grados g ON n.id_nivel = g.id_nivel
    LEFT JOIN secciones s ON g.id_grado = s.id_grado
    LEFT JOIN matriculas m ON s.id_seccion = m.id_seccion AND m.estado = 'ACTIVA'
    GROUP BY n.id_nivel
    ORDER BY n.orden
`).all();

for (const d of distNivel) {
    console.log(`  ${d.nombre.padEnd(15)} → ${d.total} estudiantes`);
}

db.close();

console.log('\n' + '='.repeat(50));
console.log('🎉 INSERCIÓN MASIVA COMPLETADA EXITOSAMENTE');
console.log('='.repeat(50));
console.log('\n📋 Credenciales de acceso:');
console.log('   Usuario: admin');
console.log('   Contraseña: admin123\n');
