-- ============================================
-- SISTEMA DE GESTIÓN ESCOLAR INTERNACIONAL
-- Versión SQLite - Desarrollo Local
-- IDs VARCHAR autoincrementales (PER-0001, EST-0001, etc.)
-- ============================================

PRAGMA foreign_keys = ON;

-- ============================================
-- TABLA DE SECUENCIAS PARA AUTOINCREMENTO
-- ============================================
CREATE TABLE IF NOT EXISTS secuencias (
    tabla TEXT PRIMARY KEY,
    ultimo_valor INTEGER DEFAULT 0,
    prefijo TEXT NOT NULL,
    fecha_actualizacion TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: paises
-- ============================================
CREATE TABLE IF NOT EXISTS paises (
    id_pais TEXT PRIMARY KEY,
    codigo_iso TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    nacionalidad TEXT,
    estado TEXT DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO', 'INACTIVO')),
    fecha_registro TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: personas
-- ============================================
CREATE TABLE IF NOT EXISTS personas (
    id_persona TEXT PRIMARY KEY,
    dni TEXT,
    tipo_documento TEXT DEFAULT 'DNI' CHECK(tipo_documento IN ('DNI', 'PASAPORTE', 'CARNET_EXTRANJERIA', 'OTRO')),
    numero_documento TEXT NOT NULL,
    id_pais TEXT DEFAULT 'PAIS-0001',
    apellidos TEXT NOT NULL,
    nombres TEXT NOT NULL,
    fecha_nacimiento TEXT,
    genero TEXT CHECK(genero IN ('M', 'F')),
    telefono TEXT,
    email TEXT,
    direccion TEXT,
    estado TEXT DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO', 'INACTIVO')),
    fecha_registro TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_pais) REFERENCES paises(id_pais),
    UNIQUE (tipo_documento, numero_documento)
);

-- ============================================
-- TABLA: estudiantes
-- ============================================
CREATE TABLE IF NOT EXISTS estudiantes (
    id_estudiante TEXT PRIMARY KEY,
    id_persona TEXT UNIQUE NOT NULL,
    id_pais_origen TEXT,
    codigo_estudiante TEXT UNIQUE NOT NULL,
    fecha_ingreso TEXT NOT NULL,
    es_internacional INTEGER DEFAULT 0,
    estado TEXT DEFAULT 'MATRICULADO' CHECK(estado IN ('MATRICULADO', 'RETIRADO', 'GRADUADO')),
    FOREIGN KEY (id_persona) REFERENCES personas(id_persona),
    FOREIGN KEY (id_pais_origen) REFERENCES paises(id_pais)
);

-- ============================================
-- TABLA: apoderados
-- ============================================
CREATE TABLE IF NOT EXISTS apoderados (
    id_apoderado TEXT PRIMARY KEY,
    id_persona TEXT UNIQUE NOT NULL,
    parentesco TEXT NOT NULL,
    ocupacion TEXT,
    FOREIGN KEY (id_persona) REFERENCES personas(id_persona)
);

-- ============================================
-- TABLA: estudiante_apoderado
-- ============================================
CREATE TABLE IF NOT EXISTS estudiante_apoderado (
    id_estudiante_apoderado TEXT PRIMARY KEY,
    id_estudiante TEXT NOT NULL,
    id_apoderado TEXT NOT NULL,
    es_principal INTEGER DEFAULT 0,
    UNIQUE (id_estudiante, id_apoderado),
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id_estudiante),
    FOREIGN KEY (id_apoderado) REFERENCES apoderados(id_apoderado)
);

-- ============================================
-- TABLA: docentes
-- ============================================
CREATE TABLE IF NOT EXISTS docentes (
    id_docente TEXT PRIMARY KEY,
    id_persona TEXT UNIQUE NOT NULL,
    codigo_docente TEXT UNIQUE NOT NULL,
    especialidad TEXT,
    estado TEXT DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO', 'INACTIVO')),
    FOREIGN KEY (id_persona) REFERENCES personas(id_persona)
);

-- ============================================
-- TABLA: niveles_educativos
-- ============================================
CREATE TABLE IF NOT EXISTS niveles_educativos (
    id_nivel TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    orden INTEGER NOT NULL
);

-- ============================================
-- TABLA: grados
-- ============================================
CREATE TABLE IF NOT EXISTS grados (
    id_grado TEXT PRIMARY KEY,
    id_nivel TEXT NOT NULL,
    nombre TEXT NOT NULL,
    orden INTEGER NOT NULL,
    FOREIGN KEY (id_nivel) REFERENCES niveles_educativos(id_nivel)
);

-- ============================================
-- TABLA: anos_escolares
-- ============================================
CREATE TABLE IF NOT EXISTS anos_escolares (
    id_ano_escolar TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    fecha_inicio TEXT NOT NULL,
    fecha_fin TEXT NOT NULL,
    estado TEXT DEFAULT 'EN_CURSO' CHECK(estado IN ('EN_CURSO', 'FINALIZADO'))
);

-- ============================================
-- TABLA: secciones
-- ============================================
CREATE TABLE IF NOT EXISTS secciones (
    id_seccion TEXT PRIMARY KEY,
    id_grado TEXT NOT NULL,
    id_ano_escolar TEXT NOT NULL,
    codigo TEXT NOT NULL,
    capacidad_maxima INTEGER DEFAULT 30,
    estado TEXT DEFAULT 'ACTIVA' CHECK(estado IN ('ACTIVA', 'INACTIVA')),
    UNIQUE (id_grado, id_ano_escolar, codigo),
    FOREIGN KEY (id_grado) REFERENCES grados(id_grado),
    FOREIGN KEY (id_ano_escolar) REFERENCES anos_escolares(id_ano_escolar)
);

-- ============================================
-- TABLA: matriculas
-- ============================================
CREATE TABLE IF NOT EXISTS matriculas (
    id_matricula TEXT PRIMARY KEY,
    id_estudiante TEXT NOT NULL,
    id_seccion TEXT NOT NULL,
    fecha_matricula TEXT DEFAULT (date('now')),
    estado TEXT DEFAULT 'ACTIVA' CHECK(estado IN ('ACTIVA', 'ANULADA')),
    UNIQUE (id_estudiante, id_seccion),
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id_estudiante),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion)
);

-- ============================================
-- TABLA: areas_curriculares
-- ============================================
CREATE TABLE IF NOT EXISTS areas_curriculares (
    id_area TEXT PRIMARY KEY,
    nombre TEXT NOT NULL
);

-- ============================================
-- TABLA: cursos
-- ============================================
CREATE TABLE IF NOT EXISTS cursos (
    id_curso TEXT PRIMARY KEY,
    id_area TEXT NOT NULL,
    nombre TEXT NOT NULL,
    horas_semanales INTEGER DEFAULT 2,
    FOREIGN KEY (id_area) REFERENCES areas_curriculares(id_area)
);

-- ============================================
-- TABLA: curso_grado
-- ============================================
CREATE TABLE IF NOT EXISTS curso_grado (
    id_curso_grado TEXT PRIMARY KEY,
    id_curso TEXT NOT NULL,
    id_grado TEXT NOT NULL,
    UNIQUE (id_curso, id_grado),
    FOREIGN KEY (id_curso) REFERENCES cursos(id_curso),
    FOREIGN KEY (id_grado) REFERENCES grados(id_grado)
);

-- ============================================
-- TABLA: dias_semana
-- ============================================
CREATE TABLE IF NOT EXISTS dias_semana (
    id_dia TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    abreviacion TEXT NOT NULL,
    orden INTEGER NOT NULL UNIQUE
);

-- ============================================
-- TABLA: horas_academicas
-- ============================================
CREATE TABLE IF NOT EXISTS horas_academicas (
    id_hora TEXT PRIMARY KEY,
    hora_inicio TEXT NOT NULL,
    hora_fin TEXT NOT NULL,
    numero_hora INTEGER NOT NULL,
    UNIQUE (hora_inicio)
);

-- ============================================
-- TABLA: ambientes
-- ============================================
CREATE TABLE IF NOT EXISTS ambientes (
    id_ambiente TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT DEFAULT 'AULA' CHECK(tipo IN ('AULA', 'LABORATORIO', 'TALLER')),
    capacidad INTEGER,
    estado TEXT DEFAULT 'DISPONIBLE' CHECK(estado IN ('DISPONIBLE', 'MANTENIMIENTO'))
);

-- ============================================
-- TABLA: horarios_base
-- ============================================
CREATE TABLE IF NOT EXISTS horarios_base (
    id_horario_base TEXT PRIMARY KEY,
    id_seccion TEXT NOT NULL,
    id_ano_escolar TEXT NOT NULL,
    estado TEXT DEFAULT 'BORRADOR' CHECK(estado IN ('BORRADOR', 'ACTIVO')),
    UNIQUE (id_seccion, id_ano_escolar),
    FOREIGN KEY (id_seccion) REFERENCES secciones(id_seccion),
    FOREIGN KEY (id_ano_escolar) REFERENCES anos_escolares(id_ano_escolar)
);

-- ============================================
-- TABLA: detalle_horario
-- ============================================
CREATE TABLE IF NOT EXISTS detalle_horario (
    id_detalle_horario TEXT PRIMARY KEY,
    id_horario_base TEXT NOT NULL,
    id_dia TEXT NOT NULL,
    id_hora TEXT NOT NULL,
    id_curso TEXT NOT NULL,
    id_docente TEXT NOT NULL,
    id_ambiente TEXT NOT NULL,
    UNIQUE (id_horario_base, id_dia, id_hora, id_ambiente),
    FOREIGN KEY (id_horario_base) REFERENCES horarios_base(id_horario_base),
    FOREIGN KEY (id_dia) REFERENCES dias_semana(id_dia),
    FOREIGN KEY (id_hora) REFERENCES horas_academicas(id_hora),
    FOREIGN KEY (id_curso) REFERENCES cursos(id_curso),
    FOREIGN KEY (id_docente) REFERENCES docentes(id_docente),
    FOREIGN KEY (id_ambiente) REFERENCES ambientes(id_ambiente)
);

-- ============================================
-- TABLA: periodos_academicos
-- ============================================
CREATE TABLE IF NOT EXISTS periodos_academicos (
    id_periodo TEXT PRIMARY KEY,
    id_ano_escolar TEXT NOT NULL,
    numero_periodo INTEGER NOT NULL CHECK (numero_periodo BETWEEN 1 AND 4),
    nombre TEXT NOT NULL,
    fecha_inicio TEXT NOT NULL,
    fecha_fin TEXT NOT NULL,
    FOREIGN KEY (id_ano_escolar) REFERENCES anos_escolares(id_ano_escolar)
);

-- ============================================
-- TABLA: evaluaciones
-- ============================================
CREATE TABLE IF NOT EXISTS evaluaciones (
    id_evaluacion TEXT PRIMARY KEY,
    id_periodo TEXT NOT NULL,
    nombre_evaluacion TEXT NOT NULL,
    fecha_evaluacion TEXT NOT NULL,
    peso REAL NOT NULL,
    FOREIGN KEY (id_periodo) REFERENCES periodos_academicos(id_periodo)
);

-- ============================================
-- TABLA: calificaciones
-- ============================================
CREATE TABLE IF NOT EXISTS calificaciones (
    id_calificacion TEXT PRIMARY KEY,
    id_evaluacion TEXT NOT NULL,
    id_estudiante TEXT NOT NULL,
    valor REAL NOT NULL CHECK (valor BETWEEN 0 AND 20),
    fecha_calificacion TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (id_evaluacion, id_estudiante),
    FOREIGN KEY (id_evaluacion) REFERENCES evaluaciones(id_evaluacion),
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id_estudiante)
);

-- ============================================
-- TABLA: asistencia
-- ============================================
CREATE TABLE IF NOT EXISTS asistencia (
    id_asistencia TEXT PRIMARY KEY,
    id_estudiante TEXT NOT NULL,
    id_detalle_horario TEXT NOT NULL,
    fecha TEXT NOT NULL,
    estado TEXT DEFAULT 'PRESENTE' CHECK(estado IN ('PRESENTE', 'TARDANZA', 'FALTA', 'JUSTIFICADO')),
    UNIQUE (id_estudiante, id_detalle_horario, fecha),
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id_estudiante),
    FOREIGN KEY (id_detalle_horario) REFERENCES detalle_horario(id_detalle_horario)
);

-- ============================================
-- TABLA: conceptos_pago
-- ============================================
CREATE TABLE IF NOT EXISTS conceptos_pago (
    id_concepto TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('MATRICULA', 'PENSION', 'OTROS')),
    monto_base REAL NOT NULL
);

-- ============================================
-- TABLA: obligaciones_pago
-- ============================================
CREATE TABLE IF NOT EXISTS obligaciones_pago (
    id_obligacion TEXT PRIMARY KEY,
    id_estudiante TEXT NOT NULL,
    id_concepto TEXT NOT NULL,
    monto_original REAL NOT NULL,
    monto_pendiente REAL NOT NULL,
    fecha_vencimiento TEXT NOT NULL,
    estado TEXT DEFAULT 'PENDIENTE' CHECK(estado IN ('PENDIENTE', 'PAGADO', 'VENCIDO')),
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id_estudiante),
    FOREIGN KEY (id_concepto) REFERENCES conceptos_pago(id_concepto)
);

-- ============================================
-- TABLA: pagos
-- ============================================
CREATE TABLE IF NOT EXISTS pagos (
    id_pago TEXT PRIMARY KEY,
    id_obligacion TEXT NOT NULL,
    monto REAL NOT NULL,
    fecha_pago TEXT NOT NULL,
    metodo_pago TEXT NOT NULL CHECK(metodo_pago IN ('EFECTIVO', 'TRANSFERENCIA', 'TARJETA')),
    FOREIGN KEY (id_obligacion) REFERENCES obligaciones_pago(id_obligacion)
);

-- ============================================
-- TABLA: roles
-- ============================================
CREATE TABLE IF NOT EXISTS roles (
    id_rol TEXT PRIMARY KEY,
    nombre TEXT UNIQUE NOT NULL,
    nivel_acceso INTEGER DEFAULT 1
);

-- ============================================
-- TABLA: usuarios
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario TEXT PRIMARY KEY,
    id_persona TEXT UNIQUE,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    id_rol TEXT NOT NULL,
    estado TEXT DEFAULT 'ACTIVO' CHECK(estado IN ('ACTIVO', 'INACTIVO')),
    FOREIGN KEY (id_persona) REFERENCES personas(id_persona),
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);

-- ============================================
-- TABLA: informacion_migratoria
-- ============================================
CREATE TABLE IF NOT EXISTS informacion_migratoria (
    id_info_migratoria TEXT PRIMARY KEY,
    id_persona TEXT NOT NULL,
    tipo_visa TEXT,
    numero_visa TEXT,
    fecha_emision_visa TEXT,
    fecha_expiracion_visa TEXT,
    permiso_estudio TEXT,
    fecha_ingreso_pais TEXT,
    institucion_procedencia TEXT,
    pais_procedencia TEXT,
    observaciones TEXT,
    FOREIGN KEY (id_persona) REFERENCES personas(id_persona),
    FOREIGN KEY (pais_procedencia) REFERENCES paises(id_pais)
);

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Secuencias
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('PAIS', 'PAIS', 10);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('PER', 'PER', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('EST', 'EST', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('APO', 'APO', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('ESAP', 'ESAP', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('DOC', 'DOC', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('NIV', 'NIV', 3);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('GRA', 'GRA', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('ANO', 'ANO', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('SEC', 'SEC', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('MAT', 'MAT', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('ARE', 'ARE', 6);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('CUR', 'CUR', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('CG', 'CG', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('DIA', 'DIA', 6);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('HOR', 'HOR', 6);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('AMB', 'AMB', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('HOB', 'HOB', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('DEH', 'DEH', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('PERI', 'PERI', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('EVAL', 'EVAL', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('CAL', 'CAL', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('ASIS', 'ASIS', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('CON', 'CON', 4);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('OBL', 'OBL', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('PAG', 'PAG', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('ROL', 'ROL', 6);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('USU', 'USU', 0);
INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES ('MIG', 'MIG', 0);

-- Países
INSERT INTO paises (id_pais, codigo_iso, nombre, nacionalidad) VALUES 
('PAIS-0001', 'PE', 'Perú', 'Peruano'),
('PAIS-0002', 'US', 'Estados Unidos', 'Estadounidense'),
('PAIS-0003', 'MX', 'México', 'Mexicano'),
('PAIS-0004', 'ES', 'España', 'Español'),
('PAIS-0005', 'CO', 'Colombia', 'Colombiano'),
('PAIS-0006', 'AR', 'Argentina', 'Argentino'),
('PAIS-0007', 'CL', 'Chile', 'Chileno'),
('PAIS-0008', 'BR', 'Brasil', 'Brasileño'),
('PAIS-0009', 'FR', 'Francia', 'Francés'),
('PAIS-0010', 'DE', 'Alemania', 'Alemán');

-- Días de la semana
INSERT INTO dias_semana (id_dia, nombre, abreviacion, orden) VALUES
('DIA-0001', 'Lunes', 'LU', 1),
('DIA-0002', 'Martes', 'MA', 2),
('DIA-0003', 'Miércoles', 'MI', 3),
('DIA-0004', 'Jueves', 'JU', 4),
('DIA-0005', 'Viernes', 'VI', 5),
('DIA-0006', 'Sábado', 'SA', 6);

-- Roles
INSERT INTO roles (id_rol, nombre, nivel_acceso) VALUES
('ROL-0001', 'Administrador', 100),
('ROL-0002', 'Director', 90),
('ROL-0003', 'Docente', 80),
('ROL-0004', 'Secretaria', 70),
('ROL-0005', 'Apoderado', 50),
('ROL-0006', 'Estudiante', 40);

-- Conceptos de pago
INSERT INTO conceptos_pago (id_concepto, nombre, tipo, monto_base) VALUES
('CON-0001', 'Matrícula', 'MATRICULA', 500.00),
('CON-0002', 'Pensión Mensual', 'PENSION', 300.00),
('CON-0003', 'Materiales', 'OTROS', 150.00),
('CON-0004', 'Actividades', 'OTROS', 100.00);

-- Horas académicas
INSERT INTO horas_academicas (id_hora, hora_inicio, hora_fin, numero_hora) VALUES
('HOR-0001', '07:30:00', '08:10:00', 1),
('HOR-0002', '08:10:00', '08:50:00', 2),
('HOR-0003', '08:50:00', '09:30:00', 3),
('HOR-0004', '09:50:00', '10:30:00', 4),
('HOR-0005', '10:30:00', '11:10:00', 5),
('HOR-0006', '11:10:00', '11:50:00', 6);

-- Niveles educativos
INSERT INTO niveles_educativos (id_nivel, nombre, orden) VALUES
('NIV-0001', 'Inicial', 1),
('NIV-0002', 'Primaria', 2),
('NIV-0003', 'Secundaria', 3);

-- Áreas curriculares
INSERT INTO areas_curriculares (id_area, nombre) VALUES
('ARE-0001', 'Matemática'),
('ARE-0002', 'Comunicación'),
('ARE-0003', 'Ciencias'),
('ARE-0004', 'Idiomas'),
('ARE-0005', 'Educación Física'),
('ARE-0006', 'Arte');
