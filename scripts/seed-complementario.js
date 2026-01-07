// ============================================
// SCRIPT COMPLEMENTARIO - COMPLETAR TABLAS VACÍAS
// curso_grado, horarios, evaluaciones, calificaciones, asistencia, info_migratoria
// ============================================

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'sgai.db');
const db = new Database(dbPath);

console.log('🚀 COMPLETANDO TABLAS VACÍAS - SGAI\n');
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

function randomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const date = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
    return date.toISOString().split('T')[0];
}

// ============================================
// 1. CURSO_GRADO - Asignar cursos a grados
// ============================================
console.log('\n📚 Creando asignaciones curso-grado...');

const cursos = db.prepare('SELECT * FROM cursos').all();
const grados = db.prepare('SELECT * FROM grados').all();

let cursoGradoCount = 0;
for (const grado of grados) {
    // Cada grado tiene entre 8-12 cursos asignados
    const cursosParaGrado = cursos.slice(0, randomInt(8, Math.min(12, cursos.length)));
    for (const curso of cursosParaGrado) {
        try {
            const id = generateId('CG');
            db.prepare('INSERT INTO curso_grado (id_curso_grado, id_curso, id_grado) VALUES (?, ?, ?)').run(
                id, curso.id_curso, grado.id_grado
            );
            cursoGradoCount++;
        } catch (e) {
            // Ignore duplicates
        }
    }
}
console.log(`  ✅ ${cursoGradoCount} asignaciones curso-grado creadas`);

// ============================================
// 2. HORARIOS_BASE Y DETALLE_HORARIO
// ============================================
console.log('\n📅 Creando horarios...');

const secciones = db.prepare('SELECT * FROM secciones').all();
const anoEscolar = db.prepare("SELECT * FROM anos_escolares WHERE estado = 'EN_CURSO'").get();
const docentes = db.prepare('SELECT * FROM docentes').all();
const ambientes = db.prepare('SELECT * FROM ambientes').all();
const dias = db.prepare('SELECT * FROM dias_semana ORDER BY orden').all();
const horas = db.prepare('SELECT * FROM horas_academicas ORDER BY numero_hora').all();

let horarioBaseCount = 0;
let detalleHorarioCount = 0;

for (const seccion of secciones) {
    // Crear horario base para la sección
    const horarioBaseId = generateId('HB');
    db.prepare(`
        INSERT INTO horarios_base (id_horario_base, id_seccion, id_ano_escolar, estado)
        VALUES (?, ?, ?, 'ACTIVO')
    `).run(horarioBaseId, seccion.id_seccion, anoEscolar.id_ano_escolar);
    horarioBaseCount++;

    // Obtener cursos del grado de esta sección
    const cursoGrado = db.prepare(`
        SELECT c.* FROM cursos c
        JOIN curso_grado cg ON c.id_curso = cg.id_curso
        WHERE cg.id_grado = ?
    `).all(seccion.id_grado);

    // Crear detalle de horario (lunes a viernes, 6 horas)
    for (let diaIdx = 0; diaIdx < 5; diaIdx++) { // Solo lunes a viernes
        const dia = dias[diaIdx];
        for (const hora of horas) {
            const curso = randomElement(cursoGrado.length > 0 ? cursoGrado : cursos);
            const docente = randomElement(docentes);
            const ambiente = randomElement(ambientes);

            try {
                const detalleId = generateId('DH');
                db.prepare(`
                    INSERT INTO detalle_horario (id_detalle_horario, id_horario_base, id_dia, id_hora, id_curso, id_docente, id_ambiente)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `).run(detalleId, horarioBaseId, dia.id_dia, hora.id_hora, curso.id_curso, docente.id_docente, ambiente.id_ambiente);
                detalleHorarioCount++;
            } catch (e) {
                // Ignore constraint errors (same ambiente at same time)
            }
        }
    }
}
console.log(`  ✅ ${horarioBaseCount} horarios base creados`);
console.log(`  ✅ ${detalleHorarioCount} detalles de horario creados`);

// ============================================
// 3. EVALUACIONES
// ============================================
console.log('\n📝 Creando evaluaciones...');

const periodos = db.prepare('SELECT * FROM periodos_academicos ORDER BY numero_periodo').all();

const tiposEvaluacion = [
    { nombre: 'Examen Parcial', peso: 0.30 },
    { nombre: 'Examen Final', peso: 0.30 },
    { nombre: 'Trabajo Práctico', peso: 0.15 },
    { nombre: 'Participación', peso: 0.10 },
    { nombre: 'Tarea', peso: 0.15 }
];

const evaluacionesCreadas = [];

for (const periodo of periodos) {
    for (const tipo of tiposEvaluacion) {
        const evalId = generateId('EVA');
        const fechaEval = randomDate(periodo.fecha_inicio, periodo.fecha_fin);

        db.prepare(`
            INSERT INTO evaluaciones (id_evaluacion, id_periodo, nombre_evaluacion, fecha_evaluacion, peso)
            VALUES (?, ?, ?, ?, ?)
        `).run(evalId, periodo.id_periodo, `${tipo.nombre} - ${periodo.nombre}`, fechaEval, tipo.peso);

        evaluacionesCreadas.push({ id: evalId, periodo: periodo.id_periodo });
    }
}
console.log(`  ✅ ${evaluacionesCreadas.length} evaluaciones creadas`);

// ============================================
// 4. CALIFICACIONES
// ============================================
console.log('\n📊 Creando calificaciones...');

const estudiantes = db.prepare('SELECT * FROM estudiantes').all();
let calificacionCount = 0;

// Solo calificiamos las evaluaciones del primer bimestre (para no crear demasiados registros)
const evaluacionesPrimerBimestre = evaluacionesCreadas.filter(e =>
    periodos.find(p => p.id_periodo === e.periodo)?.numero_periodo === 1
);

for (const estudiante of estudiantes) {
    for (const evaluacion of evaluacionesPrimerBimestre) {
        // 90% de estudiantes tienen calificación
        if (Math.random() > 0.1) {
            const calId = generateId('CAL');
            // Distribución realista de notas (10-20, con media en 14)
            let nota = Math.round((Math.random() * 0.4 + 0.6) * 20); // Entre 12 y 20
            if (Math.random() < 0.1) nota = randomInt(5, 11); // 10% notas bajas
            nota = Math.min(20, Math.max(0, nota));

            try {
                db.prepare(`
                    INSERT INTO calificaciones (id_calificacion, id_evaluacion, id_estudiante, valor)
                    VALUES (?, ?, ?, ?)
                `).run(calId, evaluacion.id, estudiante.id_estudiante, nota);
                calificacionCount++;
            } catch (e) {
                // Ignore duplicates
            }
        }
    }
    if ((calificacionCount) % 500 === 0) process.stdout.write(`\r  Calificaciones: ${calificacionCount}...`);
}
console.log(`\n  ✅ ${calificacionCount} calificaciones creadas`);

// ============================================
// 5. ASISTENCIA
// ============================================
console.log('\n✅ Creando registros de asistencia...');

const detallesHorario = db.prepare('SELECT * FROM detalle_horario').all();
const estadosAsistencia = ['PRESENTE', 'PRESENTE', 'PRESENTE', 'PRESENTE', 'TARDANZA', 'FALTA', 'JUSTIFICADO']; // 60% presente

// Solo asistencia de las últimas 2 semanas de marzo
const fechasAsistencia = [];
for (let d = 1; d <= 10; d++) {
    const fecha = new Date(2024, 2, d); // Marzo 2024
    if (fecha.getDay() !== 0 && fecha.getDay() !== 6) { // No fines de semana
        fechasAsistencia.push(`2024-03-${String(d).padStart(2, '0')}`);
    }
}

let asistenciaCount = 0;

// Solo para algunos estudiantes y detalles (para no crear millones de registros)
const estudiantesMuestra = estudiantes.slice(0, 200); // 200 estudiantes
const detallesMuestra = detallesHorario.slice(0, 50); // 50 clases

for (const estudiante of estudiantesMuestra) {
    for (const detalle of detallesMuestra) {
        for (const fecha of fechasAsistencia) {
            if (Math.random() > 0.3) { // 70% de registros
                const asistId = generateId('ASI');
                const estado = randomElement(estadosAsistencia);

                try {
                    db.prepare(`
                        INSERT INTO asistencia (id_asistencia, id_estudiante, id_detalle_horario, fecha, estado)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(asistId, estudiante.id_estudiante, detalle.id_detalle_horario, fecha, estado);
                    asistenciaCount++;
                } catch (e) {
                    // Ignore duplicates
                }
            }
        }
    }
    if (asistenciaCount % 1000 === 0) process.stdout.write(`\r  Asistencia: ${asistenciaCount}...`);
}
console.log(`\n  ✅ ${asistenciaCount} registros de asistencia creados`);

// ============================================
// 6. INFORMACIÓN MIGRATORIA (estudiantes internacionales)
// ============================================
console.log('\n🌍 Creando información migratoria...');

const estudiantesInternacionales = db.prepare(`
    SELECT e.*, p.id_persona 
    FROM estudiantes e 
    JOIN personas p ON e.id_persona = p.id_persona
    WHERE e.es_internacional = 1
`).all();

const paisesOrigen = db.prepare("SELECT * FROM paises WHERE id_pais != 'PAIS-0001'").all();
const tiposVisa = ['ESTUDIANTE', 'TURISTA', 'RESIDENTE', 'TEMPORAL'];
const instituciones = [
    'Colegio Internacional de Miami', 'British School of New York', 'Liceo Francés de México',
    'Deutsche Schule Buenos Aires', 'Colegio Colombiano Bogotá', 'Instituto Santiago Chile',
    'Escola Brasileira São Paulo', 'Academia Internacional Madrid'
];

let infoMigCount = 0;

for (const est of estudiantesInternacionales) {
    const infoId = generateId('IM');
    const paisOrigen = randomElement(paisesOrigen);
    const tipoVisa = randomElement(tiposVisa);
    const fechaEmision = randomDate('2023-01-01', '2024-02-28');
    const fechaExp = randomDate('2025-01-01', '2027-12-31');
    const fechaIngreso = randomDate('2024-01-01', '2024-02-28');
    const institucion = randomElement(instituciones);

    db.prepare(`
        INSERT INTO informacion_migratoria (
            id_info_migratoria, id_persona, tipo_visa, numero_visa, 
            fecha_emision_visa, fecha_expiracion_visa, permiso_estudio,
            fecha_ingreso_pais, institucion_procedencia, pais_procedencia, observaciones
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        infoId, est.id_persona, tipoVisa, `VISA-${randomInt(100000, 999999)}`,
        fechaEmision, fechaExp, `PE-${randomInt(10000, 99999)}`,
        fechaIngreso, institucion, paisOrigen.id_pais,
        'Estudiante de intercambio académico'
    );
    infoMigCount++;
}
console.log(`  ✅ ${infoMigCount} registros de información migratoria creados`);

// ============================================
// 7. VERIFICACIÓN FINAL
// ============================================
console.log('\n📊 VERIFICACIÓN DE TABLAS COMPLETADAS:');
console.log('='.repeat(50));

const verificaciones = [
    { tabla: 'curso_grado', query: 'SELECT COUNT(*) as total FROM curso_grado' },
    { tabla: 'horarios_base', query: 'SELECT COUNT(*) as total FROM horarios_base' },
    { tabla: 'detalle_horario', query: 'SELECT COUNT(*) as total FROM detalle_horario' },
    { tabla: 'evaluaciones', query: 'SELECT COUNT(*) as total FROM evaluaciones' },
    { tabla: 'calificaciones', query: 'SELECT COUNT(*) as total FROM calificaciones' },
    { tabla: 'asistencia', query: 'SELECT COUNT(*) as total FROM asistencia' },
    { tabla: 'informacion_migratoria', query: 'SELECT COUNT(*) as total FROM informacion_migratoria' }
];

for (const v of verificaciones) {
    const result = db.prepare(v.query).get();
    console.log(`  ${v.tabla.padEnd(25)} → ${result.total} registros`);
}

// Estadísticas adicionales
console.log('\n📈 ESTADÍSTICAS ADICIONALES:');
const statsCalif = db.prepare('SELECT AVG(valor) as promedio, MIN(valor) as min, MAX(valor) as max FROM calificaciones').get();
console.log(`  Calificaciones: Promedio ${statsCalif.promedio?.toFixed(2) || 0}, Min ${statsCalif.min || 0}, Max ${statsCalif.max || 0}`);

const statsAsist = db.prepare(`
    SELECT estado, COUNT(*) as total 
    FROM asistencia 
    GROUP BY estado
`).all();
console.log('  Asistencia por estado:');
for (const s of statsAsist) {
    console.log(`    - ${s.estado}: ${s.total}`);
}

db.close();

console.log('\n' + '='.repeat(50));
console.log('🎉 TABLAS COMPLETADAS EXITOSAMENTE');
console.log('='.repeat(50) + '\n');
