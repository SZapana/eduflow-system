-- MySQL dump 10.13  Distrib 8.0.44, for Linux (x86_64)
--
-- Host: localhost    Database: gestion_escolar_db
-- ------------------------------------------------------
-- Server version	8.0.44-0ubuntu0.22.04.2

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ambientes`
--

DROP TABLE IF EXISTS `ambientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ambientes` (
  `id_ambiente` varchar(10) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `tipo` enum('AULA','LABORATORIO','TALLER') DEFAULT 'AULA',
  `capacidad` int DEFAULT NULL,
  `estado` enum('DISPONIBLE','MANTENIMIENTO') DEFAULT 'DISPONIBLE',
  PRIMARY KEY (`id_ambiente`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ambientes`
--

LOCK TABLES `ambientes` WRITE;
/*!40000 ALTER TABLE `ambientes` DISABLE KEYS */;
INSERT INTO `ambientes` VALUES ('AMB-0001','Aula 101','AULA',30,'DISPONIBLE'),('AMB-0002','Aula 102','AULA',30,'DISPONIBLE'),('AMB-0003','Aula 103','AULA',30,'DISPONIBLE'),('AMB-0004','Aula 201','AULA',30,'DISPONIBLE'),('AMB-0005','Aula 202','AULA',30,'DISPONIBLE'),('AMB-0006','Aula 203','AULA',30,'DISPONIBLE'),('AMB-0007','Aula 301','AULA',25,'DISPONIBLE'),('AMB-0008','Aula 302','AULA',25,'DISPONIBLE'),('AMB-0009','Laboratorio de Ciencias','LABORATORIO',20,'DISPONIBLE'),('AMB-0010','Laboratorio de Computación','LABORATORIO',25,'DISPONIBLE'),('AMB-0011','Taller de Arte','TALLER',15,'DISPONIBLE'),('AMB-0012','Sala de Música','TALLER',20,'DISPONIBLE'),('AMB-0013','Aula 303','AULA',25,'MANTENIMIENTO'),('AMB-0014','Patio Cubierto','TALLER',40,'DISPONIBLE');
/*!40000 ALTER TABLE `ambientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `anos_escolares`
--

DROP TABLE IF EXISTS `anos_escolares`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `anos_escolares` (
  `id_ano_escolar` varchar(10) NOT NULL,
  `nombre` varchar(9) NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  `estado` enum('EN_CURSO','FINALIZADO') DEFAULT 'EN_CURSO',
  PRIMARY KEY (`id_ano_escolar`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `anos_escolares`
--

LOCK TABLES `anos_escolares` WRITE;
/*!40000 ALTER TABLE `anos_escolares` DISABLE KEYS */;
INSERT INTO `anos_escolares` VALUES ('ANO-0001','2023-2024','2023-03-01','2023-12-15','FINALIZADO'),('ANO-0002','2024-2025','2024-03-01','2024-12-15','EN_CURSO'),('ANO-0003','2025','2025-03-01','2025-12-15','EN_CURSO');
/*!40000 ALTER TABLE `anos_escolares` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `apoderados`
--

DROP TABLE IF EXISTS `apoderados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `apoderados` (
  `id_apoderado` varchar(10) NOT NULL,
  `id_persona` varchar(10) NOT NULL,
  `parentesco` varchar(50) NOT NULL,
  `ocupacion` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id_apoderado`),
  UNIQUE KEY `id_persona` (`id_persona`),
  CONSTRAINT `apoderados_ibfk_1` FOREIGN KEY (`id_persona`) REFERENCES `personas` (`id_persona`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `apoderados`
--

LOCK TABLES `apoderados` WRITE;
/*!40000 ALTER TABLE `apoderados` DISABLE KEYS */;
INSERT INTO `apoderados` VALUES ('APO-0001','PER-0045','Padre','Ingeniero'),('APO-0002','PER-0046','Madre','Contadora'),('APO-0003','PER-0047','Padre','Médico'),('APO-0004','PER-0048','Madre','Abogada'),('APO-0005','PER-0049','Padre','Arquitecto'),('APO-0006','PER-0050','Madre','Psicóloga'),('APO-0007','PER-0051','Padre','Empresario'),('APO-0008','PER-0052','Madre','Docente'),('APO-0009','PER-0053','Padre','Ingeniero Civil'),('APO-0010','PER-0054','Madre','Administradora'),('APO-0011','PER-0055','Padre','Diplomático'),('APO-0012','PER-0056','Madre','Traductora'),('APO-0013','PER-0057','Padre','Empresario Internacional'),('APO-0014','PER-0058','Madre','Profesora de Idiomas'),('APO-0015','PER-0059','Padre','Comerciante');
/*!40000 ALTER TABLE `apoderados` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `areas_curriculares`
--

DROP TABLE IF EXISTS `areas_curriculares`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areas_curriculares` (
  `id_area` varchar(10) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  PRIMARY KEY (`id_area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areas_curriculares`
--

LOCK TABLES `areas_curriculares` WRITE;
/*!40000 ALTER TABLE `areas_curriculares` DISABLE KEYS */;
/*!40000 ALTER TABLE `areas_curriculares` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asistencia`
--

DROP TABLE IF EXISTS `asistencia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asistencia` (
  `id_asistencia` varchar(10) NOT NULL,
  `id_estudiante` varchar(10) NOT NULL,
  `id_detalle_horario` varchar(10) NOT NULL,
  `fecha` date NOT NULL,
  `estado` enum('PRESENTE','TARDANZA','FALTA','JUSTIFICADO') DEFAULT 'PRESENTE',
  PRIMARY KEY (`id_asistencia`),
  UNIQUE KEY `uk_asistencia_estudiante_fecha` (`id_estudiante`,`id_detalle_horario`,`fecha`),
  KEY `id_detalle_horario` (`id_detalle_horario`),
  CONSTRAINT `asistencia_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id_estudiante`),
  CONSTRAINT `asistencia_ibfk_2` FOREIGN KEY (`id_detalle_horario`) REFERENCES `detalle_horario` (`id_detalle_horario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asistencia`
--

LOCK TABLES `asistencia` WRITE;
/*!40000 ALTER TABLE `asistencia` DISABLE KEYS */;
INSERT INTO `asistencia` VALUES ('ASIS-0001','EST-0001','DEH-0001','2024-04-01','PRESENTE'),('ASIS-0002','EST-0003','DEH-0001','2024-04-01','PRESENTE'),('ASIS-0003','EST-0004','DEH-0001','2024-04-01','PRESENTE'),('ASIS-0004','EST-0005','DEH-0001','2024-04-01','TARDANZA'),('ASIS-0005','EST-0011','DEH-0001','2024-04-01','PRESENTE'),('ASIS-0006','EST-0001','DEH-0007','2024-04-02','PRESENTE'),('ASIS-0007','EST-0003','DEH-0007','2024-04-02','PRESENTE'),('ASIS-0008','EST-0004','DEH-0007','2024-04-02','FALTA'),('ASIS-0009','EST-0005','DEH-0007','2024-04-02','PRESENTE'),('ASIS-0010','EST-0011','DEH-0007','2024-04-02','PRESENTE'),('ASIS-0011','EST-0001','DEH-0013','2024-04-03','PRESENTE'),('ASIS-0012','EST-0003','DEH-0013','2024-04-03','PRESENTE'),('ASIS-0013','EST-0004','DEH-0013','2024-04-03','JUSTIFICADO'),('ASIS-0014','EST-0005','DEH-0013','2024-04-03','PRESENTE'),('ASIS-0015','EST-0011','DEH-0013','2024-04-03','PRESENTE'),('ASIS-0016','EST-0001','DEH-0019','2024-04-04','PRESENTE'),('ASIS-0017','EST-0003','DEH-0019','2024-04-04','TARDANZA'),('ASIS-0018','EST-0004','DEH-0019','2024-04-04','PRESENTE'),('ASIS-0019','EST-0005','DEH-0019','2024-04-04','PRESENTE'),('ASIS-0020','EST-0011','DEH-0019','2024-04-04','PRESENTE'),('ASIS-0021','EST-0001','DEH-0025','2024-04-05','PRESENTE'),('ASIS-0022','EST-0003','DEH-0025','2024-04-05','PRESENTE'),('ASIS-0023','EST-0004','DEH-0025','2024-04-05','PRESENTE'),('ASIS-0024','EST-0005','DEH-0025','2024-04-05','FALTA'),('ASIS-0025','EST-0011','DEH-0025','2024-04-05','PRESENTE');
/*!40000 ALTER TABLE `asistencia` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calificaciones`
--

DROP TABLE IF EXISTS `calificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calificaciones` (
  `id_calificacion` varchar(10) NOT NULL,
  `id_evaluacion` varchar(10) NOT NULL,
  `id_estudiante` varchar(10) NOT NULL,
  `valor` decimal(5,2) NOT NULL,
  `fecha_calificacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_calificacion`),
  UNIQUE KEY `uk_calificacion_estudiante` (`id_evaluacion`,`id_estudiante`),
  KEY `id_estudiante` (`id_estudiante`),
  CONSTRAINT `calificaciones_ibfk_1` FOREIGN KEY (`id_evaluacion`) REFERENCES `evaluaciones` (`id_evaluacion`),
  CONSTRAINT `calificaciones_ibfk_2` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id_estudiante`),
  CONSTRAINT `calificaciones_chk_1` CHECK ((`valor` between 0 and 20))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calificaciones`
--

LOCK TABLES `calificaciones` WRITE;
/*!40000 ALTER TABLE `calificaciones` DISABLE KEYS */;
INSERT INTO `calificaciones` VALUES ('CAL-0001','EVAL-0001','EST-0001',16.50,'2025-12-18 09:30:00'),('CAL-0002','EVAL-0001','EST-0003',18.00,'2025-12-18 09:30:00'),('CAL-0003','EVAL-0001','EST-0004',15.00,'2025-12-18 09:30:00'),('CAL-0004','EVAL-0001','EST-0005',17.50,'2025-12-18 09:30:00'),('CAL-0005','EVAL-0001','EST-0011',14.00,'2025-12-18 09:30:00'),('CAL-0006','EVAL-0002','EST-0001',19.00,'2025-12-18 09:30:00'),('CAL-0007','EVAL-0002','EST-0003',16.50,'2025-12-18 09:30:00'),('CAL-0008','EVAL-0002','EST-0004',18.00,'2025-12-18 09:30:00'),('CAL-0009','EVAL-0002','EST-0005',17.00,'2025-12-18 09:30:00'),('CAL-0010','EVAL-0002','EST-0011',15.50,'2025-12-18 09:30:00'),('CAL-0011','EVAL-0003','EST-0001',20.00,'2025-12-18 09:30:00'),('CAL-0012','EVAL-0003','EST-0003',19.00,'2025-12-18 09:30:00'),('CAL-0013','EVAL-0003','EST-0004',16.50,'2025-12-18 09:30:00'),('CAL-0014','EVAL-0003','EST-0005',18.50,'2025-12-18 09:30:00'),('CAL-0015','EVAL-0003','EST-0011',17.00,'2025-12-18 09:30:00'),('CAL-0016','EVAL-0004','EST-0001',18.50,'2025-12-18 09:30:00'),('CAL-0017','EVAL-0004','EST-0003',19.50,'2025-12-18 09:30:00'),('CAL-0018','EVAL-0004','EST-0004',16.00,'2025-12-18 09:30:00'),('CAL-0019','EVAL-0004','EST-0005',17.00,'2025-12-18 09:30:00'),('CAL-0020','EVAL-0004','EST-0011',20.00,'2025-12-18 09:30:00'),('CAL-0021','EVAL-0005','EST-0001',17.00,'2025-12-18 09:30:00'),('CAL-0022','EVAL-0005','EST-0003',18.50,'2025-12-18 09:30:00'),('CAL-0023','EVAL-0005','EST-0004',19.00,'2025-12-18 09:30:00'),('CAL-0024','EVAL-0005','EST-0005',16.50,'2025-12-18 09:30:00'),('CAL-0025','EVAL-0005','EST-0011',15.00,'2025-12-18 09:30:00');
/*!40000 ALTER TABLE `calificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `conceptos_pago`
--

DROP TABLE IF EXISTS `conceptos_pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `conceptos_pago` (
  `id_concepto` varchar(10) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `tipo` enum('MATRICULA','PENSION','OTROS') NOT NULL,
  `monto_base` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_concepto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `conceptos_pago`
--

LOCK TABLES `conceptos_pago` WRITE;
/*!40000 ALTER TABLE `conceptos_pago` DISABLE KEYS */;
/*!40000 ALTER TABLE `conceptos_pago` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `curso_grado`
--

DROP TABLE IF EXISTS `curso_grado`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `curso_grado` (
  `id_curso_grado` varchar(10) NOT NULL,
  `id_curso` varchar(10) NOT NULL,
  `id_grado` varchar(10) NOT NULL,
  PRIMARY KEY (`id_curso_grado`),
  UNIQUE KEY `uk_curso_grado` (`id_curso`,`id_grado`),
  KEY `id_grado` (`id_grado`),
  CONSTRAINT `curso_grado_ibfk_1` FOREIGN KEY (`id_curso`) REFERENCES `cursos` (`id_curso`),
  CONSTRAINT `curso_grado_ibfk_2` FOREIGN KEY (`id_grado`) REFERENCES `grados` (`id_grado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `curso_grado`
--

LOCK TABLES `curso_grado` WRITE;
/*!40000 ALTER TABLE `curso_grado` DISABLE KEYS */;
INSERT INTO `curso_grado` VALUES ('CG-0001','CUR-0001','GRA-0004'),('CG-0007','CUR-0001','GRA-0005'),('CG-0009','CUR-0002','GRA-0008'),('CG-0013','CUR-0002','GRA-0010'),('CG-0017','CUR-0003','GRA-0012'),('CG-0032','CUR-0004','GRA-0009'),('CG-0002','CUR-0005','GRA-0004'),('CG-0008','CUR-0005','GRA-0005'),('CG-0010','CUR-0006','GRA-0008'),('CG-0033','CUR-0006','GRA-0009'),('CG-0014','CUR-0007','GRA-0010'),('CG-0018','CUR-0008','GRA-0012'),('CG-0003','CUR-0009','GRA-0004'),('CG-0011','CUR-0010','GRA-0008'),('CG-0034','CUR-0010','GRA-0009'),('CG-0015','CUR-0011','GRA-0010'),('CG-0022','CUR-0011','GRA-0013'),('CG-0019','CUR-0012','GRA-0012'),('CG-0026','CUR-0012','GRA-0014'),('CG-0004','CUR-0013','GRA-0004'),('CG-0012','CUR-0014','GRA-0008'),('CG-0035','CUR-0014','GRA-0009'),('CG-0016','CUR-0014','GRA-0010'),('CG-0023','CUR-0015','GRA-0013'),('CG-0005','CUR-0016','GRA-0004'),('CG-0036','CUR-0016','GRA-0009'),('CG-0030','CUR-0017','GRA-0013'),('CG-0027','CUR-0017','GRA-0014'),('CG-0006','CUR-0018','GRA-0004'),('CG-0037','CUR-0018','GRA-0009'),('CG-0031','CUR-0019','GRA-0013'),('CG-0028','CUR-0019','GRA-0014'),('CG-0029','CUR-0020','GRA-0014'),('CG-0020','CUR-0021','GRA-0013'),('CG-0024','CUR-0021','GRA-0014'),('CG-0021','CUR-0022','GRA-0013'),('CG-0025','CUR-0022','GRA-0014');
/*!40000 ALTER TABLE `curso_grado` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cursos`
--

DROP TABLE IF EXISTS `cursos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cursos` (
  `id_curso` varchar(10) NOT NULL,
  `id_area` varchar(10) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `horas_semanales` int DEFAULT '2',
  PRIMARY KEY (`id_curso`),
  KEY `id_area` (`id_area`),
  CONSTRAINT `cursos_ibfk_1` FOREIGN KEY (`id_area`) REFERENCES `areas_curriculares` (`id_area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cursos`
--

LOCK TABLES `cursos` WRITE;
/*!40000 ALTER TABLE `cursos` DISABLE KEYS */;
INSERT INTO `cursos` VALUES ('CUR-0001','ARE-0001','Matemática Básica',6),('CUR-0002','ARE-0001','Álgebra',5),('CUR-0003','ARE-0001','Geometría',4),('CUR-0004','ARE-0001','Aritmética',5),('CUR-0005','ARE-0002','Comunicación Integral',6),('CUR-0006','ARE-0002','Lectura Crítica',4),('CUR-0007','ARE-0002','Redacción',5),('CUR-0008','ARE-0002','Literatura',4),('CUR-0009','ARE-0003','Ciencia y Ambiente',4),('CUR-0010','ARE-0003','Biología',5),('CUR-0011','ARE-0003','Física',5),('CUR-0012','ARE-0003','Química',5),('CUR-0013','ARE-0004','Inglés Básico',3),('CUR-0014','ARE-0004','Inglés Intermedio',4),('CUR-0015','ARE-0004','Francés',3),('CUR-0016','ARE-0005','Educación Física',2),('CUR-0017','ARE-0005','Deportes',2),('CUR-0018','ARE-0006','Arte y Cultura',2),('CUR-0019','ARE-0006','Música',2),('CUR-0020','ARE-0006','Teatro',2),('CUR-0021','ARE-0001','Cálculo',5),('CUR-0022','ARE-0002','Ortografía y Gramática',4);
/*!40000 ALTER TABLE `cursos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalle_horario`
--

DROP TABLE IF EXISTS `detalle_horario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_horario` (
  `id_detalle_horario` varchar(10) NOT NULL,
  `id_horario_base` varchar(10) NOT NULL,
  `id_dia` varchar(10) NOT NULL,
  `id_hora` varchar(10) NOT NULL,
  `id_curso` varchar(10) NOT NULL,
  `id_docente` varchar(10) NOT NULL,
  `id_ambiente` varchar(10) NOT NULL,
  PRIMARY KEY (`id_detalle_horario`),
  UNIQUE KEY `uk_horario_dia_hora_ambiente` (`id_horario_base`,`id_dia`,`id_hora`,`id_ambiente`),
  KEY `id_dia` (`id_dia`),
  KEY `id_hora` (`id_hora`),
  KEY `id_curso` (`id_curso`),
  KEY `id_docente` (`id_docente`),
  KEY `id_ambiente` (`id_ambiente`),
  CONSTRAINT `detalle_horario_ibfk_1` FOREIGN KEY (`id_horario_base`) REFERENCES `horarios_base` (`id_horario_base`),
  CONSTRAINT `detalle_horario_ibfk_2` FOREIGN KEY (`id_dia`) REFERENCES `dias_semana` (`id_dia`),
  CONSTRAINT `detalle_horario_ibfk_3` FOREIGN KEY (`id_hora`) REFERENCES `horas_academicas` (`id_hora`),
  CONSTRAINT `detalle_horario_ibfk_4` FOREIGN KEY (`id_curso`) REFERENCES `cursos` (`id_curso`),
  CONSTRAINT `detalle_horario_ibfk_5` FOREIGN KEY (`id_docente`) REFERENCES `docentes` (`id_docente`),
  CONSTRAINT `detalle_horario_ibfk_6` FOREIGN KEY (`id_ambiente`) REFERENCES `ambientes` (`id_ambiente`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_horario`
--

LOCK TABLES `detalle_horario` WRITE;
/*!40000 ALTER TABLE `detalle_horario` DISABLE KEYS */;
INSERT INTO `detalle_horario` VALUES ('DEH-0001','HOB-0001','DIA-0001','HOR-0001','CUR-0001','DOC-0001','AMB-0001'),('DEH-0002','HOB-0001','DIA-0001','HOR-0002','CUR-0001','DOC-0001','AMB-0001'),('DEH-0003','HOB-0001','DIA-0001','HOR-0003','CUR-0005','DOC-0002','AMB-0001'),('DEH-0004','HOB-0001','DIA-0001','HOR-0004','CUR-0005','DOC-0002','AMB-0001'),('DEH-0005','HOB-0001','DIA-0001','HOR-0005','CUR-0013','DOC-0004','AMB-0001'),('DEH-0006','HOB-0001','DIA-0001','HOR-0006','CUR-0013','DOC-0004','AMB-0001'),('DEH-0007','HOB-0001','DIA-0002','HOR-0001','CUR-0001','DOC-0001','AMB-0001'),('DEH-0008','HOB-0001','DIA-0002','HOR-0002','CUR-0009','DOC-0003','AMB-0001'),('DEH-0009','HOB-0001','DIA-0002','HOR-0003','CUR-0005','DOC-0002','AMB-0001'),('DEH-0010','HOB-0001','DIA-0002','HOR-0004','CUR-0005','DOC-0002','AMB-0001'),('DEH-0011','HOB-0001','DIA-0002','HOR-0005','CUR-0016','DOC-0005','AMB-0014'),('DEH-0012','HOB-0001','DIA-0002','HOR-0006','CUR-0016','DOC-0005','AMB-0014'),('DEH-0013','HOB-0001','DIA-0003','HOR-0001','CUR-0013','DOC-0004','AMB-0001'),('DEH-0014','HOB-0001','DIA-0003','HOR-0002','CUR-0013','DOC-0004','AMB-0001'),('DEH-0015','HOB-0001','DIA-0003','HOR-0003','CUR-0009','DOC-0003','AMB-0001'),('DEH-0016','HOB-0001','DIA-0003','HOR-0004','CUR-0001','DOC-0001','AMB-0001'),('DEH-0017','HOB-0001','DIA-0003','HOR-0005','CUR-0001','DOC-0001','AMB-0001'),('DEH-0018','HOB-0001','DIA-0003','HOR-0006','CUR-0018','DOC-0006','AMB-0011'),('DEH-0019','HOB-0001','DIA-0004','HOR-0001','CUR-0005','DOC-0002','AMB-0001'),('DEH-0020','HOB-0001','DIA-0004','HOR-0002','CUR-0005','DOC-0002','AMB-0001'),('DEH-0021','HOB-0001','DIA-0004','HOR-0003','CUR-0001','DOC-0001','AMB-0001'),('DEH-0022','HOB-0001','DIA-0004','HOR-0004','CUR-0009','DOC-0003','AMB-0001'),('DEH-0023','HOB-0001','DIA-0004','HOR-0005','CUR-0013','DOC-0004','AMB-0001'),('DEH-0024','HOB-0001','DIA-0004','HOR-0006','CUR-0013','DOC-0004','AMB-0001'),('DEH-0025','HOB-0001','DIA-0005','HOR-0001','CUR-0016','DOC-0005','AMB-0014'),('DEH-0026','HOB-0001','DIA-0005','HOR-0002','CUR-0016','DOC-0005','AMB-0014'),('DEH-0027','HOB-0001','DIA-0005','HOR-0003','CUR-0018','DOC-0006','AMB-0011'),('DEH-0028','HOB-0001','DIA-0005','HOR-0004','CUR-0018','DOC-0006','AMB-0011'),('DEH-0029','HOB-0001','DIA-0005','HOR-0005','CUR-0009','DOC-0003','AMB-0001'),('DEH-0030','HOB-0001','DIA-0005','HOR-0006','CUR-0005','DOC-0002','AMB-0001');
/*!40000 ALTER TABLE `detalle_horario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dias_semana`
--

DROP TABLE IF EXISTS `dias_semana`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dias_semana` (
  `id_dia` varchar(10) NOT NULL,
  `nombre` varchar(10) NOT NULL,
  `abreviacion` char(2) NOT NULL,
  `orden` int NOT NULL,
  PRIMARY KEY (`id_dia`),
  UNIQUE KEY `orden` (`orden`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dias_semana`
--

LOCK TABLES `dias_semana` WRITE;
/*!40000 ALTER TABLE `dias_semana` DISABLE KEYS */;
/*!40000 ALTER TABLE `dias_semana` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `docentes`
--

DROP TABLE IF EXISTS `docentes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `docentes` (
  `id_docente` varchar(10) NOT NULL,
  `id_persona` varchar(10) NOT NULL,
  `codigo_docente` varchar(20) NOT NULL,
  `especialidad` varchar(100) DEFAULT NULL,
  `estado` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  PRIMARY KEY (`id_docente`),
  UNIQUE KEY `id_persona` (`id_persona`),
  UNIQUE KEY `codigo_docente` (`codigo_docente`),
  CONSTRAINT `docentes_ibfk_1` FOREIGN KEY (`id_persona`) REFERENCES `personas` (`id_persona`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `docentes`
--

LOCK TABLES `docentes` WRITE;
/*!40000 ALTER TABLE `docentes` DISABLE KEYS */;
INSERT INTO `docentes` VALUES ('DOC-0001','PER-0003','DOC-001','Matemáticas','ACTIVO'),('DOC-0002','PER-0004','DOC-002','Comunicación','ACTIVO'),('DOC-0003','PER-0005','DOC-003','Ciencias','ACTIVO'),('DOC-0004','PER-0006','DOC-004','Idiomas','ACTIVO'),('DOC-0005','PER-0007','DOC-005','Educación Física','ACTIVO'),('DOC-0006','PER-0008','DOC-006','Arte','ACTIVO'),('DOC-0007','PER-0009','DOC-007','Inglés Avanzado','ACTIVO'),('DOC-0008','PER-0010','DOC-008','Francés','ACTIVO'),('DOC-0009','PER-0011','DOC-009','Computación','ACTIVO'),('DOC-0010','PER-0012','DOC-010','Historia','ACTIVO'),('DOC-0011','PER-0013','DOC-011','Física','ACTIVO'),('DOC-0012','PER-0014','DOC-012','Química','ACTIVO');
/*!40000 ALTER TABLE `docentes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `estudiante_apoderado`
--

DROP TABLE IF EXISTS `estudiante_apoderado`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `estudiante_apoderado` (
  `id_estudiante_apoderado` varchar(10) NOT NULL,
  `id_estudiante` varchar(10) NOT NULL,
  `id_apoderado` varchar(10) NOT NULL,
  `es_principal` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id_estudiante_apoderado`),
  UNIQUE KEY `uk_estudiante_apoderado` (`id_estudiante`,`id_apoderado`),
  KEY `id_apoderado` (`id_apoderado`),
  CONSTRAINT `estudiante_apoderado_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id_estudiante`),
  CONSTRAINT `estudiante_apoderado_ibfk_2` FOREIGN KEY (`id_apoderado`) REFERENCES `apoderados` (`id_apoderado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `estudiante_apoderado`
--

LOCK TABLES `estudiante_apoderado` WRITE;
/*!40000 ALTER TABLE `estudiante_apoderado` DISABLE KEYS */;
INSERT INTO `estudiante_apoderado` VALUES ('ESAP-0001','EST-0001','APO-0001',1),('ESAP-0002','EST-0003','APO-0002',1),('ESAP-0003','EST-0004','APO-0003',1),('ESAP-0004','EST-0005','APO-0004',1),('ESAP-0005','EST-0006','APO-0005',1),('ESAP-0006','EST-0007','APO-0006',1),('ESAP-0007','EST-0008','APO-0007',1),('ESAP-0008','EST-0009','APO-0008',1),('ESAP-0009','EST-0010','APO-0009',1),('ESAP-0010','EST-0011','APO-0011',1),('ESAP-0011','EST-0012','APO-0012',1),('ESAP-0012','EST-0013','APO-0013',1),('ESAP-0013','EST-0014','APO-0014',1),('ESAP-0014','EST-0015','APO-0015',1),('ESAP-0015','EST-0021','APO-0001',1),('ESAP-0016','EST-0022','APO-0002',1),('ESAP-0017','EST-0023','APO-0003',1),('ESAP-0018','EST-0024','APO-0004',1),('ESAP-0019','EST-0025','APO-0005',1);
/*!40000 ALTER TABLE `estudiante_apoderado` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `estudiantes`
--

DROP TABLE IF EXISTS `estudiantes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `estudiantes` (
  `id_estudiante` varchar(10) NOT NULL,
  `id_persona` varchar(10) NOT NULL,
  `id_pais_origen` varchar(10) DEFAULT NULL,
  `codigo_estudiante` varchar(20) NOT NULL,
  `fecha_ingreso` date NOT NULL,
  `es_internacional` tinyint(1) DEFAULT '0',
  `estado` enum('MATRICULADO','RETIRADO','GRADUADO') DEFAULT 'MATRICULADO',
  PRIMARY KEY (`id_estudiante`),
  UNIQUE KEY `id_persona` (`id_persona`),
  UNIQUE KEY `codigo_estudiante` (`codigo_estudiante`),
  KEY `id_pais_origen` (`id_pais_origen`),
  CONSTRAINT `estudiantes_ibfk_1` FOREIGN KEY (`id_persona`) REFERENCES `personas` (`id_persona`),
  CONSTRAINT `estudiantes_ibfk_2` FOREIGN KEY (`id_pais_origen`) REFERENCES `paises` (`id_pais`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `estudiantes`
--

LOCK TABLES `estudiantes` WRITE;
/*!40000 ALTER TABLE `estudiantes` DISABLE KEYS */;
INSERT INTO `estudiantes` VALUES ('EST-0001','PER-0001',NULL,'EST-2023-001','2023-03-01',0,'MATRICULADO'),('EST-0002','PER-0002','PAIS-0002','EST-INT-2023-001','2023-03-01',1,'MATRICULADO'),('EST-0003','PER-0015',NULL,'EST-2023-002','2023-03-01',0,'MATRICULADO'),('EST-0004','PER-0016',NULL,'EST-2023-003','2023-03-01',0,'MATRICULADO'),('EST-0005','PER-0017',NULL,'EST-2023-004','2023-03-01',0,'MATRICULADO'),('EST-0006','PER-0018',NULL,'EST-2023-005','2023-03-01',0,'MATRICULADO'),('EST-0007','PER-0019',NULL,'EST-2023-006','2023-03-01',0,'MATRICULADO'),('EST-0008','PER-0020',NULL,'EST-2023-007','2023-03-01',0,'MATRICULADO'),('EST-0009','PER-0021',NULL,'EST-2023-008','2023-03-01',0,'MATRICULADO'),('EST-0010','PER-0022',NULL,'EST-2023-009','2023-03-01',0,'MATRICULADO'),('EST-0011','PER-0025','PAIS-0002','EST-INT-2023-002','2023-03-01',1,'MATRICULADO'),('EST-0012','PER-0026','PAIS-0003','EST-INT-2023-003','2023-03-01',1,'MATRICULADO'),('EST-0013','PER-0027','PAIS-0004','EST-INT-2023-004','2023-03-01',1,'MATRICULADO'),('EST-0014','PER-0028','PAIS-0005','EST-INT-2023-005','2023-03-01',1,'MATRICULADO'),('EST-0015','PER-0029','PAIS-0006','EST-INT-2023-006','2023-03-01',1,'MATRICULADO'),('EST-0016','PER-0030','PAIS-0007','EST-INT-2023-007','2023-03-01',1,'MATRICULADO'),('EST-0017','PER-0031','PAIS-0008','EST-INT-2023-008','2023-03-01',1,'MATRICULADO'),('EST-0018','PER-0032','PAIS-0009','EST-INT-2023-009','2023-03-01',1,'MATRICULADO'),('EST-0019','PER-0033','PAIS-0010','EST-INT-2023-010','2023-03-01',1,'MATRICULADO'),('EST-0020','PER-0034','PAIS-0002','EST-INT-2023-011','2023-03-01',1,'MATRICULADO'),('EST-0021','PER-0035',NULL,'EST-2022-001','2022-03-01',0,'MATRICULADO'),('EST-0022','PER-0036',NULL,'EST-2022-002','2022-03-01',0,'MATRICULADO'),('EST-0023','PER-0037',NULL,'EST-2022-003','2022-03-01',0,'MATRICULADO'),('EST-0024','PER-0038',NULL,'EST-2022-004','2022-03-01',0,'MATRICULADO'),('EST-0025','PER-0039',NULL,'EST-2022-005','2022-03-01',0,'MATRICULADO'),('EST-0026','PER-0040',NULL,'EST-2022-006','2022-03-01',0,'MATRICULADO'),('EST-0027','PER-0041',NULL,'EST-2022-007','2022-03-01',0,'MATRICULADO'),('EST-0028','PER-0042',NULL,'EST-2022-008','2022-03-01',0,'MATRICULADO'),('EST-0029','PER-0043',NULL,'EST-2022-009','2022-03-01',0,'MATRICULADO'),('EST-0030','PER-0044',NULL,'EST-2022-010','2022-03-01',0,'MATRICULADO'),('EST-0031','PER-0023',NULL,'EST-2020-001','2020-03-01',0,'GRADUADO'),('EST-0032','PER-0024',NULL,'EST-2020-002','2020-03-01',0,'GRADUADO'),('EST-0053','PER-0080',NULL,'221035','2024-03-01',0,'MATRICULADO'),('EST-0054','PER-0081',NULL,'195970','2024-03-01',0,'MATRICULADO'),('EST-0055','PER-0082',NULL,'231120','2024-03-01',0,'MATRICULADO'),('EST-0056','PER-0083',NULL,'237358','2024-03-01',0,'MATRICULADO'),('EST-0057','PER-0084',NULL,'190611','2024-03-01',0,'MATRICULADO'),('EST-0058','PER-0085',NULL,'213564','2024-03-01',0,'MATRICULADO'),('EST-0059','PER-0086',NULL,'195847','2024-03-01',0,'MATRICULADO'),('EST-0060','PER-0087',NULL,'221319','2024-03-01',0,'MATRICULADO'),('EST-0061','PER-0088',NULL,'221276','2024-03-01',0,'MATRICULADO'),('EST-0062','PER-0089',NULL,'228666','2024-03-01',0,'MATRICULADO'),('EST-0063','PER-0090',NULL,'229131','2024-03-01',0,'MATRICULADO'),('EST-0064','PER-0091',NULL,'240182','2024-03-01',0,'MATRICULADO'),('EST-0065','PER-0092',NULL,'240365','2024-03-01',0,'MATRICULADO'),('EST-0066','PER-0093',NULL,'195120','2024-03-01',0,'MATRICULADO'),('EST-0067','PER-0094',NULL,'241409','2024-03-01',0,'MATRICULADO'),('EST-0068','PER-0095',NULL,'190612','2024-03-01',0,'MATRICULADO'),('EST-0069','PER-0096',NULL,'229818','2024-03-01',0,'MATRICULADO'),('EST-0070','PER-0097',NULL,'236285','2024-03-01',0,'MATRICULADO'),('EST-0071','PER-0098',NULL,'236530','2024-03-01',0,'MATRICULADO'),('EST-0072','PER-0099',NULL,'217378','2024-03-01',0,'MATRICULADO');
/*!40000 ALTER TABLE `estudiantes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evaluaciones`
--

DROP TABLE IF EXISTS `evaluaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evaluaciones` (
  `id_evaluacion` varchar(10) NOT NULL,
  `id_periodo` varchar(10) NOT NULL,
  `nombre_evaluacion` varchar(200) NOT NULL,
  `fecha_evaluacion` date NOT NULL,
  `peso` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id_evaluacion`),
  KEY `id_periodo` (`id_periodo`),
  CONSTRAINT `evaluaciones_ibfk_1` FOREIGN KEY (`id_periodo`) REFERENCES `periodos_academicos` (`id_periodo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evaluaciones`
--

LOCK TABLES `evaluaciones` WRITE;
/*!40000 ALTER TABLE `evaluaciones` DISABLE KEYS */;
INSERT INTO `evaluaciones` VALUES ('EVAL-0001','PERI-0004','Examen Parcial de Matemáticas','2024-04-15',30.00),('EVAL-0002','PERI-0004','Trabajo Grupal de Comunicación','2024-04-20',20.00),('EVAL-0003','PERI-0004','Laboratorio de Ciencias','2024-04-25',25.00),('EVAL-0004','PERI-0004','Examen Oral de Inglés','2024-04-30',25.00),('EVAL-0005','PERI-0004','Proyecto de Arte','2024-05-10',20.00);
/*!40000 ALTER TABLE `evaluaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grados`
--

DROP TABLE IF EXISTS `grados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `grados` (
  `id_grado` varchar(10) NOT NULL,
  `id_nivel` varchar(10) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `orden` int NOT NULL,
  PRIMARY KEY (`id_grado`),
  KEY `id_nivel` (`id_nivel`),
  CONSTRAINT `grados_ibfk_1` FOREIGN KEY (`id_nivel`) REFERENCES `niveles_educativos` (`id_nivel`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grados`
--

LOCK TABLES `grados` WRITE;
/*!40000 ALTER TABLE `grados` DISABLE KEYS */;
INSERT INTO `grados` VALUES ('GRA-0001','NIV-0001','3 años',1),('GRA-0002','NIV-0001','4 años',2),('GRA-0003','NIV-0001','5 años',3),('GRA-0004','NIV-0002','1er Grado',1),('GRA-0005','NIV-0002','2do Grado',2),('GRA-0006','NIV-0002','3er Grado',3),('GRA-0007','NIV-0002','4to Grado',4),('GRA-0008','NIV-0002','5to Grado',5),('GRA-0009','NIV-0002','6to Grado',6),('GRA-0010','NIV-0003','1er Año',1),('GRA-0011','NIV-0003','2do Año',2),('GRA-0012','NIV-0003','3er Año',3),('GRA-0013','NIV-0003','4to Año',4),('GRA-0014','NIV-0003','5to Año',5);
/*!40000 ALTER TABLE `grados` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `horarios_base`
--

DROP TABLE IF EXISTS `horarios_base`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `horarios_base` (
  `id_horario_base` varchar(10) NOT NULL,
  `id_seccion` varchar(10) NOT NULL,
  `id_ano_escolar` varchar(10) NOT NULL,
  `estado` enum('BORRADOR','ACTIVO') DEFAULT 'BORRADOR',
  PRIMARY KEY (`id_horario_base`),
  UNIQUE KEY `uk_horario_seccion` (`id_seccion`,`id_ano_escolar`),
  KEY `id_ano_escolar` (`id_ano_escolar`),
  CONSTRAINT `horarios_base_ibfk_1` FOREIGN KEY (`id_seccion`) REFERENCES `secciones` (`id_seccion`),
  CONSTRAINT `horarios_base_ibfk_2` FOREIGN KEY (`id_ano_escolar`) REFERENCES `anos_escolares` (`id_ano_escolar`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `horarios_base`
--

LOCK TABLES `horarios_base` WRITE;
/*!40000 ALTER TABLE `horarios_base` DISABLE KEYS */;
INSERT INTO `horarios_base` VALUES ('HOB-0001','SEC-0007','ANO-0002','ACTIVO'),('HOB-0002','SEC-0008','ANO-0002','ACTIVO'),('HOB-0003','SEC-0011','ANO-0002','ACTIVO'),('HOB-0004','SEC-0012','ANO-0002','ACTIVO'),('HOB-0005','SEC-0013','ANO-0002','ACTIVO'),('HOB-0006','SEC-0014','ANO-0002','BORRADOR');
/*!40000 ALTER TABLE `horarios_base` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `horas_academicas`
--

DROP TABLE IF EXISTS `horas_academicas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `horas_academicas` (
  `id_hora` varchar(10) NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `numero_hora` int NOT NULL,
  PRIMARY KEY (`id_hora`),
  UNIQUE KEY `uk_hora_inicio` (`hora_inicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `horas_academicas`
--

LOCK TABLES `horas_academicas` WRITE;
/*!40000 ALTER TABLE `horas_academicas` DISABLE KEYS */;
/*!40000 ALTER TABLE `horas_academicas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `informacion_migratoria`
--

DROP TABLE IF EXISTS `informacion_migratoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `informacion_migratoria` (
  `id_info_migratoria` varchar(10) NOT NULL,
  `id_persona` varchar(10) NOT NULL,
  `tipo_visa` varchar(50) DEFAULT NULL,
  `numero_visa` varchar(50) DEFAULT NULL,
  `fecha_emision_visa` date DEFAULT NULL,
  `fecha_expiracion_visa` date DEFAULT NULL,
  `permiso_estudio` varchar(50) DEFAULT NULL,
  `fecha_ingreso_pais` date DEFAULT NULL,
  `institucion_procedencia` varchar(200) DEFAULT NULL,
  `pais_procedencia` varchar(10) DEFAULT NULL,
  `observaciones` text,
  PRIMARY KEY (`id_info_migratoria`),
  KEY `id_persona` (`id_persona`),
  KEY `pais_procedencia` (`pais_procedencia`),
  CONSTRAINT `informacion_migratoria_ibfk_1` FOREIGN KEY (`id_persona`) REFERENCES `personas` (`id_persona`),
  CONSTRAINT `informacion_migratoria_ibfk_2` FOREIGN KEY (`pais_procedencia`) REFERENCES `paises` (`id_pais`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `informacion_migratoria`
--

LOCK TABLES `informacion_migratoria` WRITE;
/*!40000 ALTER TABLE `informacion_migratoria` DISABLE KEYS */;
INSERT INTO `informacion_migratoria` VALUES ('MIG-0001','PER-0025','Estudiante','USVISA2024001','2023-01-15','2024-12-31','P-1 Estudiantil','2023-02-28','Lincoln Elementary School','PAIS-0002','Estudiante de intercambio'),('MIG-0002','PER-0026','Residente Temporal','MXVISA2024002','2023-02-01','2025-01-31','Permiso Estudio Temporal','2023-02-25','Escuela Primaria México','PAIS-0003','Familia en proceso de residencia'),('MIG-0003','PER-0027','Estudiante','ESVISA2024003','2023-01-20','2024-06-30','Autorización Estudio UE','2023-02-20','Colegio Madrid','PAIS-0004','Programa de intercambio europeo'),('MIG-0004','PER-0032','Estudiante','FRVISA2024008','2023-01-10','2024-12-31','Visa Estudiantil Larga Duración','2023-02-15','Lycée Français','PAIS-0009','Hijo de diplomático'),('MIG-0005','PER-0033','Residente','DEVISA2024009','2023-03-01','2025-02-28','Permiso Residencia Estudio','2023-03-05','Gymnasium Berlin','PAIS-0010','Familia relocalizada por trabajo');
/*!40000 ALTER TABLE `informacion_migratoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matriculas`
--

DROP TABLE IF EXISTS `matriculas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `matriculas` (
  `id_matricula` varchar(10) NOT NULL,
  `id_estudiante` varchar(10) NOT NULL,
  `id_seccion` varchar(10) NOT NULL,
  `fecha_matricula` date DEFAULT (curdate()),
  `estado` enum('ACTIVA','ANULADA') DEFAULT 'ACTIVA',
  PRIMARY KEY (`id_matricula`),
  UNIQUE KEY `uk_matricula_ano` (`id_estudiante`,`id_seccion`),
  KEY `id_seccion` (`id_seccion`),
  CONSTRAINT `matriculas_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id_estudiante`),
  CONSTRAINT `matriculas_ibfk_2` FOREIGN KEY (`id_seccion`) REFERENCES `secciones` (`id_seccion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matriculas`
--

LOCK TABLES `matriculas` WRITE;
/*!40000 ALTER TABLE `matriculas` DISABLE KEYS */;
INSERT INTO `matriculas` VALUES ('MAT-0001','EST-0001','SEC-0001','2023-03-01','ACTIVA'),('MAT-0002','EST-0003','SEC-0001','2023-03-01','ACTIVA'),('MAT-0003','EST-0004','SEC-0001','2023-03-01','ACTIVA'),('MAT-0004','EST-0005','SEC-0002','2023-03-01','ACTIVA'),('MAT-0005','EST-0006','SEC-0002','2023-03-01','ACTIVA'),('MAT-0006','EST-0011','SEC-0001','2023-03-01','ACTIVA'),('MAT-0007','EST-0012','SEC-0001','2023-03-01','ACTIVA'),('MAT-0008','EST-0021','SEC-0005','2023-03-01','ACTIVA'),('MAT-0009','EST-0022','SEC-0005','2023-03-01','ACTIVA'),('MAT-0010','EST-0023','SEC-0006','2023-03-01','ACTIVA'),('MAT-0011','EST-0001','SEC-0007','2024-03-01','ACTIVA'),('MAT-0012','EST-0003','SEC-0007','2024-03-01','ACTIVA'),('MAT-0013','EST-0004','SEC-0007','2024-03-01','ACTIVA'),('MAT-0014','EST-0005','SEC-0008','2024-03-01','ACTIVA'),('MAT-0015','EST-0006','SEC-0008','2024-03-01','ACTIVA'),('MAT-0016','EST-0011','SEC-0007','2024-03-01','ACTIVA'),('MAT-0017','EST-0012','SEC-0007','2024-03-01','ACTIVA'),('MAT-0018','EST-0021','SEC-0011','2024-03-01','ACTIVA'),('MAT-0019','EST-0022','SEC-0011','2024-03-01','ACTIVA'),('MAT-0020','EST-0023','SEC-0012','2024-03-01','ACTIVA'),('MAT-0021','EST-0024','SEC-0012','2024-03-01','ACTIVA'),('MAT-0022','EST-0025','SEC-0012','2024-03-01','ACTIVA'),('MAT-0023','EST-0026','SEC-0013','2024-03-01','ACTIVA'),('MAT-0024','EST-0027','SEC-0013','2024-03-01','ACTIVA'),('MAT-0025','EST-0028','SEC-0014','2024-03-01','ACTIVA'),('MAT-0046','EST-0053','SEC-0007','2024-03-01','ACTIVA'),('MAT-0065','EST-0072','SEC-0007','2024-03-01','ACTIVA');
/*!40000 ALTER TABLE `matriculas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `niveles_educativos`
--

DROP TABLE IF EXISTS `niveles_educativos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `niveles_educativos` (
  `id_nivel` varchar(10) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `orden` int NOT NULL,
  PRIMARY KEY (`id_nivel`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `niveles_educativos`
--

LOCK TABLES `niveles_educativos` WRITE;
/*!40000 ALTER TABLE `niveles_educativos` DISABLE KEYS */;
INSERT INTO `niveles_educativos` VALUES ('NIV-0001','Inicial',1),('NIV-0002','Primaria',2),('NIV-0003','Secundaria',3);
/*!40000 ALTER TABLE `niveles_educativos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obligaciones_pago`
--

DROP TABLE IF EXISTS `obligaciones_pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obligaciones_pago` (
  `id_obligacion` varchar(10) NOT NULL,
  `id_estudiante` varchar(10) NOT NULL,
  `id_concepto` varchar(10) NOT NULL,
  `monto_original` decimal(10,2) NOT NULL,
  `monto_pendiente` decimal(10,2) NOT NULL,
  `fecha_vencimiento` date NOT NULL,
  `estado` enum('PENDIENTE','PAGADO','VENCIDO') DEFAULT 'PENDIENTE',
  PRIMARY KEY (`id_obligacion`),
  KEY `id_estudiante` (`id_estudiante`),
  KEY `id_concepto` (`id_concepto`),
  CONSTRAINT `obligaciones_pago_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiantes` (`id_estudiante`),
  CONSTRAINT `obligaciones_pago_ibfk_2` FOREIGN KEY (`id_concepto`) REFERENCES `conceptos_pago` (`id_concepto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obligaciones_pago`
--

LOCK TABLES `obligaciones_pago` WRITE;
/*!40000 ALTER TABLE `obligaciones_pago` DISABLE KEYS */;
INSERT INTO `obligaciones_pago` VALUES ('OBL-0001','EST-0001','CON-0001',500.00,0.00,'2024-03-15','PAGADO'),('OBL-0002','EST-0003','CON-0001',500.00,500.00,'2024-03-15','VENCIDO'),('OBL-0003','EST-0004','CON-0001',500.00,0.00,'2024-03-15','PAGADO'),('OBL-0004','EST-0005','CON-0001',500.00,250.00,'2024-03-15','PENDIENTE'),('OBL-0005','EST-0001','CON-0002',300.00,0.00,'2024-03-30','PAGADO'),('OBL-0006','EST-0003','CON-0002',300.00,300.00,'2024-03-30','VENCIDO'),('OBL-0007','EST-0004','CON-0002',300.00,0.00,'2024-03-30','PAGADO'),('OBL-0008','EST-0005','CON-0002',300.00,150.00,'2024-03-30','PENDIENTE'),('OBL-0009','EST-0001','CON-0002',300.00,0.00,'2024-04-30','PAGADO'),('OBL-0010','EST-0003','CON-0002',300.00,300.00,'2024-04-30','PENDIENTE'),('OBL-0011','EST-0004','CON-0002',300.00,0.00,'2024-04-30','PAGADO'),('OBL-0012','EST-0005','CON-0002',300.00,300.00,'2024-04-30','PENDIENTE'),('OBL-0013','EST-0001','CON-0003',150.00,0.00,'2024-03-20','PAGADO'),('OBL-0014','EST-0003','CON-0003',150.00,150.00,'2024-03-20','VENCIDO'),('OBL-0015','EST-0004','CON-0003',150.00,0.00,'2024-03-20','PAGADO'),('OBL-0016','EST-0005','CON-0003',150.00,150.00,'2024-03-20','PENDIENTE');
/*!40000 ALTER TABLE `obligaciones_pago` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pagos`
--

DROP TABLE IF EXISTS `pagos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pagos` (
  `id_pago` varchar(10) NOT NULL,
  `id_obligacion` varchar(10) NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `fecha_pago` date NOT NULL,
  `metodo_pago` enum('EFECTIVO','TRANSFERENCIA','TARJETA') NOT NULL,
  PRIMARY KEY (`id_pago`),
  KEY `id_obligacion` (`id_obligacion`),
  CONSTRAINT `pagos_ibfk_1` FOREIGN KEY (`id_obligacion`) REFERENCES `obligaciones_pago` (`id_obligacion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pagos`
--

LOCK TABLES `pagos` WRITE;
/*!40000 ALTER TABLE `pagos` DISABLE KEYS */;
INSERT INTO `pagos` VALUES ('PAG-0001','OBL-0001',500.00,'2024-03-10','TRANSFERENCIA'),('PAG-0002','OBL-0005',300.00,'2024-03-28','EFECTIVO'),('PAG-0003','OBL-0009',300.00,'2024-04-25','TARJETA'),('PAG-0004','OBL-0013',150.00,'2024-03-15','EFECTIVO'),('PAG-0005','OBL-0003',500.00,'2024-03-12','TRANSFERENCIA'),('PAG-0006','OBL-0007',300.00,'2024-03-29','EFECTIVO'),('PAG-0007','OBL-0011',300.00,'2024-04-26','TARJETA'),('PAG-0008','OBL-0015',150.00,'2024-03-18','EFECTIVO'),('PAG-0009','OBL-0004',250.00,'2024-03-14','EFECTIVO'),('PAG-0010','OBL-0008',150.00,'2024-03-31','TRANSFERENCIA');
/*!40000 ALTER TABLE `pagos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paises`
--

DROP TABLE IF EXISTS `paises`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paises` (
  `id_pais` varchar(10) NOT NULL,
  `codigo_iso` char(2) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `nacionalidad` varchar(100) DEFAULT NULL,
  `estado` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pais`),
  UNIQUE KEY `codigo_iso` (`codigo_iso`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paises`
--

LOCK TABLES `paises` WRITE;
/*!40000 ALTER TABLE `paises` DISABLE KEYS */;
INSERT INTO `paises` VALUES ('PAIS-0001','PE','Perú','Peruano','ACTIVO','2025-12-18 09:27:30'),('PAIS-0002','US','Estados Unidos','Estadounidense','ACTIVO','2025-12-18 09:27:30'),('PAIS-0003','MX','México','Mexicano','ACTIVO','2025-12-18 09:27:30'),('PAIS-0004','ES','España','Español','ACTIVO','2025-12-18 09:27:30'),('PAIS-0005','CO','Colombia','Colombiano','ACTIVO','2025-12-18 09:27:30'),('PAIS-0006','AR','Argentina','Argentino','ACTIVO','2025-12-18 09:27:30'),('PAIS-0007','CL','Chile','Chileno','ACTIVO','2025-12-18 09:27:30'),('PAIS-0008','BR','Brasil','Brasileño','ACTIVO','2025-12-18 09:27:30'),('PAIS-0009','FR','Francia','Francés','ACTIVO','2025-12-18 09:27:30'),('PAIS-0010','DE','Alemania','Alemán','ACTIVO','2025-12-18 09:27:30');
/*!40000 ALTER TABLE `paises` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `periodos_academicos`
--

DROP TABLE IF EXISTS `periodos_academicos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `periodos_academicos` (
  `id_periodo` varchar(10) NOT NULL,
  `id_ano_escolar` varchar(10) NOT NULL,
  `numero_periodo` int NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  PRIMARY KEY (`id_periodo`),
  KEY `id_ano_escolar` (`id_ano_escolar`),
  CONSTRAINT `periodos_academicos_ibfk_1` FOREIGN KEY (`id_ano_escolar`) REFERENCES `anos_escolares` (`id_ano_escolar`),
  CONSTRAINT `periodos_academicos_chk_1` CHECK ((`numero_periodo` between 1 and 4))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `periodos_academicos`
--

LOCK TABLES `periodos_academicos` WRITE;
/*!40000 ALTER TABLE `periodos_academicos` DISABLE KEYS */;
INSERT INTO `periodos_academicos` VALUES ('PERI-0001','ANO-0001',1,'Primer Trimestre 2023','2023-03-01','2023-05-31'),('PERI-0002','ANO-0001',2,'Segundo Trimestre 2023','2023-06-01','2023-08-31'),('PERI-0003','ANO-0001',3,'Tercer Trimestre 2023','2023-09-01','2023-11-30'),('PERI-0004','ANO-0002',1,'Primer Trimestre 2024','2024-03-01','2024-05-31'),('PERI-0005','ANO-0002',2,'Segundo Trimestre 2024','2024-06-01','2024-08-31'),('PERI-0006','ANO-0002',3,'Tercer Trimestre 2024','2024-09-01','2024-11-30'),('PERI-0007','ANO-0002',4,'Cuarto Trimestre 2024','2024-12-01','2024-12-15');
/*!40000 ALTER TABLE `periodos_academicos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personas`
--

DROP TABLE IF EXISTS `personas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personas` (
  `id_persona` varchar(10) NOT NULL,
  `dni` varchar(20) DEFAULT NULL,
  `tipo_documento` enum('DNI','PASAPORTE','CARNET_EXTRANJERIA','OTRO') DEFAULT 'DNI',
  `numero_documento` varchar(20) NOT NULL,
  `id_pais` varchar(10) DEFAULT 'PAIS-0001',
  `apellidos` varchar(100) NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `genero` enum('M','F') DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `direccion` text,
  `estado` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_persona`),
  UNIQUE KEY `uk_tipo_numero_doc` (`tipo_documento`,`numero_documento`),
  KEY `id_pais` (`id_pais`),
  CONSTRAINT `personas_ibfk_1` FOREIGN KEY (`id_pais`) REFERENCES `paises` (`id_pais`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personas`
--

LOCK TABLES `personas` WRITE;
/*!40000 ALTER TABLE `personas` DISABLE KEYS */;
INSERT INTO `personas` VALUES ('PER-0003','12345678','DNI','12345678','PAIS-0001','Rodríguez','Carlos','1980-05-15','M','987654321','crodriguez@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0004','23456789','DNI','23456789','PAIS-0001','Gómez','Ana María','1975-08-20','F','987654322','agomez@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0005','34567890','DNI','34567890','PAIS-0001','Torres','Luis','1982-11-30','M','987654323','ltorres@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0006','45678901','DNI','45678901','PAIS-0001','Mendoza','Rosa','1978-03-25','F','987654324','rmendoza@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0007','56789012','DNI','56789012','PAIS-0001','Silva','Jorge','1985-07-10','M','987654325','jsilva@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0008','67890123','DNI','67890123','PAIS-0001','Castro','Patricia','1979-12-05','F','987654326','pcastro@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0009','78901234','PASAPORTE','US876543','PAIS-0002','Johnson','Michael','1976-09-18','M','987654327','mjohnson@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0010','89012345','PASAPORTE','UK123456','PAIS-0009','Dubois','Marie','1983-04-22','F','987654328','mdubois@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0011','90123456','DNI','90123456','PAIS-0001','Rojas','Pedro','1981-06-14','M','987654329','projas@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0012','01234567','DNI','01234567','PAIS-0001','Vargas','Carmen','1977-02-28','F','987654330','cvargas@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0013','11223344','DNI','11223344','PAIS-0001','Quispe','Juan','1984-10-08','M','987654331','jquispe@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0014','22334455','PASAPORTE','DE778899','PAIS-0010','Schmidt','Klaus','1974-01-12','M','987654332','kschmidt@colegio.edu',NULL,'ACTIVO','2025-12-18 09:30:00'),('PER-0015','33445566','DNI','33445566','PAIS-0001','López','Juan','2010-03-15','M','987111111','jlopez@email.com','Av. Primavera 123','ACTIVO','2025-12-18 09:30:00'),('PER-0016','44556677','DNI','44556677','PAIS-0001','Martínez','Sofía','2009-07-22','F','987222222','smartinez@email.com','Jr. Libertad 456','ACTIVO','2025-12-18 09:30:00'),('PER-0017','55667788','DNI','55667788','PAIS-0001','García','Diego','2011-11-10','M','987333333','dgarcia@email.com','Calle Los Pinos 789','ACTIVO','2025-12-18 09:30:00'),('PER-0018','66778899','DNI','66778899','PAIS-0001','Fernández','Valeria','2010-05-30','F','987444444','vfernandez@email.com','Av. Central 101','ACTIVO','2025-12-18 09:30:00'),('PER-0019','77889900','DNI','77889900','PAIS-0001','Díaz','Andrés','2009-12-05','M','987555555','adiaz@email.com','Jr. Unión 202','ACTIVO','2025-12-18 09:30:00'),('PER-0020','88990011','DNI','88990011','PAIS-0001','Pérez','Camila','2011-02-18','F','987666666','cperez@email.com','Calle Las Flores 303','ACTIVO','2025-12-18 09:30:00'),('PER-0021','99001122','DNI','99001122','PAIS-0001','Sánchez','Mateo','2010-08-25','M','987777777','msanchez@email.com','Av. Los Álamos 404','ACTIVO','2025-12-18 09:30:00'),('PER-0022','10112233','DNI','10112233','PAIS-0001','Romero','Lucía','2009-04-12','F','987888888','lromero@email.com','Jr. Las Palmeras 505','ACTIVO','2025-12-18 09:30:00'),('PER-0023','20223344','DNI','20223344','PAIS-0001','Álvarez','Nicolás','2011-06-20','M','987999999','nalvarez@email.com','Calle San Martín 606','ACTIVO','2025-12-18 09:30:00'),('PER-0024','30334455','DNI','30334455','PAIS-0001','Ruiz','Isabella','2010-10-08','F','987000000','iruiz@email.com','Av. Las Gardenias 707','ACTIVO','2025-12-18 09:30:00'),('PER-0025',NULL,'PASAPORTE','US2024001','PAIS-0002','Smith','Emily','2009-09-14','F','987111000','esmith@email.com','Av. Internacional 801','ACTIVO','2025-12-18 09:30:00'),('PER-0026',NULL,'PASAPORTE','MX2024002','PAIS-0003','Hernández','Carlos','2010-11-25','M','987222000','chernandez@email.com','Calle Extranjera 802','ACTIVO','2025-12-18 09:30:00'),('PER-0027',NULL,'PASAPORTE','ES2024003','PAIS-0004','González','Martina','2011-03-08','F','987333000','mgonzalez@email.com','Jr. Europa 803','ACTIVO','2025-12-18 09:30:00'),('PER-0028',NULL,'PASAPORTE','CO2024004','PAIS-0005','Ramírez','Santiago','2009-12-19','M','987444000','sramirez@email.com','Av. América 804','ACTIVO','2025-12-18 09:30:00'),('PER-0029',NULL,'PASAPORTE','AR2024005','PAIS-0006','Fernández','Valentina','2010-07-03','F','987555000','vfernandez2@email.com','Calle del Sur 805','ACTIVO','2025-12-18 09:30:00'),('PER-0030',NULL,'PASAPORTE','CL2024006','PAIS-0007','Muñoz','Benjamín','2011-01-28','M','987666000','bmunoz@email.com','Jr. Andino 806','ACTIVO','2025-12-18 09:30:00'),('PER-0031',NULL,'PASAPORTE','BR2024007','PAIS-0008','Silva','Gabriela','2010-04-17','F','987777000','gsilva@email.com','Av. Brasil 807','ACTIVO','2025-12-18 09:30:00'),('PER-0032',NULL,'PASAPORTE','FR2024008','PAIS-0009','Leroy','Antoine','2009-08-22','M','987888000','aleroy@email.com','Calle París 808','ACTIVO','2025-12-18 09:30:00'),('PER-0033',NULL,'PASAPORTE','DE2024009','PAIS-0010','Müller','Anna','2010-02-11','F','987999000','amuller@email.com','Av. Berlín 809','ACTIVO','2025-12-18 09:30:00'),('PER-0034',NULL,'PASAPORTE','US2024010','PAIS-0002','Williams','James','2011-05-06','M','987000111','jwilliams@email.com','Jr. Washington 810','ACTIVO','2025-12-18 09:30:00'),('PER-0035','40445566','DNI','40445566','PAIS-0001','Castro','Daniela','2008-03-10','F','987111222','dcastro@email.com','Av. Los Olivos 911','ACTIVO','2025-12-18 09:30:00'),('PER-0036','50556677','DNI','50556677','PAIS-0001','Ortega','Sebastián','2007-11-05','M','987222333','sortega@email.com','Jr. Las Acacias 912','ACTIVO','2025-12-18 09:30:00'),('PER-0037','60667788','DNI','60667788','PAIS-0001','Reyes','Mariana','2008-07-19','F','987333444','mreyes@email.com','Calle Las Rosas 913','ACTIVO','2025-12-18 09:30:00'),('PER-0038','70778899','DNI','70778899','PAIS-0001','Morales','Fernando','2007-09-30','M','987444555','fmorales@email.com','Av. Las Lomas 914','ACTIVO','2025-12-18 09:30:00'),('PER-0039','80889900','DNI','80889900','PAIS-0001','Santos','Gabriela','2008-12-15','F','987555666','gsantos@email.com','Jr. Los Laureles 915','ACTIVO','2025-12-18 09:30:00'),('PER-0040','90990011','DNI','90990011','PAIS-0001','Vega','Ricardo','2007-04-25','M','987666777','rvega@email.com','Calle Las Violetas 916','ACTIVO','2025-12-18 09:30:00'),('PER-0041','01012233','DNI','01012233','PAIS-0001','Guerrero','Paola','2008-08-08','F','987777888','pguerrero@email.com','Av. Las Orquídeas 917','ACTIVO','2025-12-18 09:30:00'),('PER-0042','12123344','DNI','12123344','PAIS-0001','Flores','Roberto','2007-10-12','M','987888999','rflores@email.com','Jr. Las Margaritas 918','ACTIVO','2025-12-18 09:30:00'),('PER-0043','23234455','DNI','23234455','PAIS-0001','Medina','Cecilia','2008-01-28','F','987999000','cmedina@email.com','Calle Los Girasoles 919','ACTIVO','2025-12-18 09:30:00'),('PER-0044','34345566','DNI','34345566','PAIS-0001','Campos','Héctor','2007-06-14','M','987000111','hcampos@email.com','Av. Los Nardos 920','ACTIVO','2025-12-18 09:30:00'),('PER-0045','45456677','DNI','45456677','PAIS-0001','López','Roberto','1978-05-20','M','988111111','rlopez@email.com','Av. Primavera 123','ACTIVO','2025-12-18 09:30:00'),('PER-0046','56567788','DNI','56567788','PAIS-0001','Martínez','Elena','1980-09-15','F','988222222','emartinez@email.com','Jr. Libertad 456','ACTIVO','2025-12-18 09:30:00'),('PER-0047','67678899','DNI','67678899','PAIS-0001','García','Miguel','1975-12-10','M','988333333','mgarcia@email.com','Calle Los Pinos 789','ACTIVO','2025-12-18 09:30:00'),('PER-0048','78789900','DNI','78789900','PAIS-0001','Fernández','Claudia','1979-03-25','F','988444444','cfernandez@email.com','Av. Central 101','ACTIVO','2025-12-18 09:30:00'),('PER-0049','89890011','DNI','89890011','PAIS-0001','Díaz','Jorge','1976-08-05','M','988555555','jdiaz@email.com','Jr. Unión 202','ACTIVO','2025-12-18 09:30:00'),('PER-0050','90901122','DNI','90901122','PAIS-0001','Pérez','María','1982-11-18','F','988666666','mperez@email.com','Calle Las Flores 303','ACTIVO','2025-12-18 09:30:00'),('PER-0051','10111223','DNI','10111223','PAIS-0001','Sánchez','Ricardo','1977-02-28','M','988777777','rsanchez@email.com','Av. Los Álamos 404','ACTIVO','2025-12-18 09:30:00'),('PER-0052','21222334','DNI','21222334','PAIS-0001','Romero','Susana','1981-07-12','F','988888888','sromero@email.com','Jr. Las Palmeras 505','ACTIVO','2025-12-18 09:30:00'),('PER-0053','32333445','DNI','32333445','PAIS-0001','Álvarez','Fernando','1974-10-20','M','988999999','falvarez@email.com','Calle San Martín 606','ACTIVO','2025-12-18 09:30:00'),('PER-0054','43444556','DNI','43444556','PAIS-0001','Ruiz','Carmen','1978-04-08','F','988000000','cruiz@email.com','Av. Las Gardenias 707','ACTIVO','2025-12-18 09:30:00'),('PER-0055',NULL,'PASAPORTE','USAPO001','PAIS-0002','Smith','Robert','1972-06-14','M','988111000','rsmith@email.com','Av. Internacional 801','ACTIVO','2025-12-18 09:30:00'),('PER-0056',NULL,'PASAPORTE','MXAPO002','PAIS-0003','Hernández','Laura','1975-09-25','F','988222000','lhernandez@email.com','Calle Extranjera 802','ACTIVO','2025-12-18 09:30:00'),('PER-0057',NULL,'PASAPORTE','ESAPO003','PAIS-0004','González','Antonio','1970-01-08','M','988333000','agonzalez@email.com','Jr. Europa 803','ACTIVO','2025-12-18 09:30:00'),('PER-0058',NULL,'PASAPORTE','COAPO004','PAIS-0005','Ramírez','Sandra','1976-05-19','F','988444000','sramirez2@email.com','Av. América 804','ACTIVO','2025-12-18 09:30:00'),('PER-0059',NULL,'PASAPORTE','ARAPO005','PAIS-0006','Fernández','Javier','1973-08-03','M','988555000','jfernandez@email.com','Calle del Sur 805','ACTIVO','2025-12-18 09:30:00'),('PER-0080','75876239','DNI','75876239','PAIS-0001','ARAPA QUEA','KEVIN GABRIEL','2001-08-07','M','929620331','kevin.arapa@edu.pe','Jr. Libertad 129','ACTIVO','2025-12-23 13:22:59'),('PER-0081','75749220','DNI','75749220','PAIS-0001','ARAPA JAQUIS','YENIFER ADELAIDA','2005-05-02','F','952154759','yenifer.arapa@edu.pe','Jr. Puno 527','ACTIVO','2025-12-23 13:22:59'),('PER-0082','60067706','DNI','60067706','PAIS-0001','ARAPA IDME','CANDY SONIA','2001-04-19','F','944940188','candy.arapa@edu.pe','Jr. Libertad 101','ACTIVO','2025-12-23 13:22:59'),('PER-0083','72487752','DNI','72487752','PAIS-0001','ARAPA ARRATIA','DUBERT OSCAR','2000-06-13','M','956748699','dubert.arapa@edu.pe','Jr. Cajamarca 914','ACTIVO','2025-12-23 13:22:59'),('PER-0084','73894110','DNI','73894110','PAIS-0001','ARCE GARATE','ROY ORLANDO','2003-11-07','M','950267640','roy.arce@edu.pe','Jr. Cajamarca 741','ACTIVO','2025-12-23 13:22:59'),('PER-0085','77488857','DNI','77488857','PAIS-0001','ARHUATA SILVA','MELANI','2003-04-05','M','975457495','melani.arhuata@edu.pe','Jr. Libertad 660','ACTIVO','2025-12-23 13:22:59'),('PER-0086','72814930','DNI','72814930','PAIS-0001','ARIZACA FLORES','ANTHONI BRAULIO','2004-01-14','M','929836951','anthoni.arizaca@edu.pe','Jr. Cajamarca 599','ACTIVO','2025-12-23 13:22:59'),('PER-0087','74472341','DNI','74472341','PAIS-0001','AROCUTIPA ATENCIO','IMELDA','2002-02-19','F','939999465','imelda.arocutipa@edu.pe','Jr. Moquegua 771','ACTIVO','2025-12-23 13:22:59'),('PER-0088','73740330','DNI','73740330','PAIS-0001','ARPI ARPI','SOFIA YENI','2004-03-18','M','915724641','sofia.arpi@edu.pe','Jr. Puno 332','ACTIVO','2025-12-23 13:22:59'),('PER-0089','74562693','DNI','74562693','PAIS-0001','ASCENCIO CHAMBILLA','IVAN NILTON','2004-06-28','M','958512683','ivan.ascencio@edu.pe','Jr. Puno 174','ACTIVO','2025-12-23 13:22:59'),('PER-0090','70668140','DNI','70668140','PAIS-0001','AYQUI PACHACUTE','ERVIN','2001-06-27','M','967449099','ervin.ayqui@edu.pe','Jr. Puno 220','ACTIVO','2025-12-23 13:22:59'),('PER-0091','74629378','DNI','74629378','PAIS-0001','BACA QUISPE','OMAR SERGIO','2005-09-21','M','937117050','omar.baca@edu.pe','Jr. Puno 961','ACTIVO','2025-12-23 13:22:59'),('PER-0092','71475798','DNI','71475798','PAIS-0001','BAILON SARDON','YANIRA MILAGROS','2005-06-06','F','986355818','yanira.bailon@edu.pe','Jr. Moquegua 146','ACTIVO','2025-12-23 13:22:59'),('PER-0093','75129575','DNI','75129575','PAIS-0001','BARRANTES CALLATA','TANIA CELESTE','2006-04-17','F','983566815','tania.barrantes@edu.pe','Jr. Moquegua 848','ACTIVO','2025-12-23 13:22:59'),('PER-0094','71534592','DNI','71534592','PAIS-0001','BELIZARIO RODRIGUEZ','YAQUELIN NATALY','2006-11-04','F','965215235','yaquelin.belizario@edu.pe','Jr. Moquegua 111','ACTIVO','2025-12-23 13:22:59'),('PER-0095','76777179','DNI','76777179','PAIS-0001','BELTRAN CORONEL','BRAYAN ROMARIO','2006-08-07','M','988463791','brayan.beltran@edu.pe','Jr. Puno 558','ACTIVO','2025-12-23 13:22:59'),('PER-0096','76470787','DNI','76470787','PAIS-0001','BENAVENTE PINO','CRISTALY ROCIO','2005-04-15','F','924469986','cristaly.benavente@edu.pe','Jr. Libertad 965','ACTIVO','2025-12-23 13:22:59'),('PER-0097','76081371','DNI','76081371','PAIS-0001','BENIQUE CORONEL','RONY RENAN','2000-05-18','M','913910298','rony.benique@edu.pe','Jr. Moquegua 452','ACTIVO','2025-12-23 13:22:59'),('PER-0098','74642889','DNI','74642889','PAIS-0001','BOTETANO MAMANI','BETZA LUZ','2000-05-16','F','966183225','betza.botetano@edu.pe','Jr. Puno 604','ACTIVO','2025-12-23 13:22:59'),('PER-0099','73445538','DNI','73445538','PAIS-0001','CACERES MOYA','LIZ CLAUDINA','2001-04-04','F','933494348','liz.caceres@edu.pe','Jr. Cajamarca 647','ACTIVO','2025-12-23 13:22:59'),('PER-0101','71621785','DNI','71621785','PAIS-0001','GUTIERREZ MAMANI','SAMUEL TANNER','2001-05-12','M','910293847','samuel.gutierrez@edu.pe','Jr. Puno 123','ACTIVO','2025-03-01 05:00:00'),('PER-0102','73135798','DNI','73135798','PAIS-0001','HUARACHI LAURENTE','EBERTH ROYER','2002-11-03','M','921384956','eberth.huarachi@edu.pe','Av. Floral 456','ACTIVO','2025-03-02 05:00:00'),('PER-0103','72682214','DNI','72682214','PAIS-0001','CHARCA APAZA','YULIET VANESA','2005-02-18','F','932475067','yuliet.charca@edu.pe','Calle Lima 789','ACTIVO','2025-03-01 05:00:00'),('PER-0104','74642589','DNI','74642589','PAIS-0001','MAMANI QUISPE','KENJHY ROYER','2003-09-22','M','943566178','kenjhy.mamani@edu.pe','Jr. Tacna 321','ACTIVO','2025-03-03 05:00:00'),('PER-0105','73580287','DNI','73580287','PAIS-0001','MOROCCO FLORES','PEDRO RONALD','2000-04-11','M','954657289','pedro.morocco@edu.pe','Av. Moquegua 654','ACTIVO','2025-03-01 05:00:00'),('PER-0106','48308088','DNI','48308088','PAIS-0001','ZAMBRANO HUAYHUA','PETER ALVARO','2001-12-09','M','965748390','peter.zambrano@edu.pe','Urb. Laykakota 987','ACTIVO','2025-03-04 05:00:00'),('PER-0107','72760645','DNI','72760645','PAIS-0001','COYLA GIHUALLANCA','MARTHA INES','2004-08-30','F','976839401','martha.coyla@edu.pe','Jr. Huancané 246','ACTIVO','2025-03-02 05:00:00'),('PER-0108','43922147','DNI','43922147','PAIS-0001','MAMANI QUISPE','ROGELIO','2006-05-17','M','987920512','rogelio.mamani@edu.pe','Av. Arequipa 135','ACTIVO','2025-03-01 05:00:00'),('PER-0109','70217374','DNI','70217374','PAIS-0001','QUISPE SURCO','DANTE NOEL','2005-01-25','M','998011623','dante.quispe@edu.pe','Calle Melgar 864','ACTIVO','2025-03-05 05:00:00'),('PER-0110','71793651','DNI','71793651','PAIS-0001','ITUSACA BELTRAN','MARCIAL DINO','2002-10-14','M','909102734','marcial.itusaca@edu.pe','Jr. Ilo 975','ACTIVO','2025-03-02 05:00:00'),('PER-0111','75333485','DNI','75333485','PAIS-0001','ORTIZ MAMANI','BRYTANY SHANTHAL','2005-07-22','F','910193845','brytany.ortiz@edu.pe','Av. Simón Bolívar 357','ACTIVO','2025-03-01 05:00:00'),('PER-0112','70770607','DNI','70770607','PAIS-0001','ALAVE CHOQUECOTA','JOSE LUIS','2003-03-08','M','921284956','jose.alave@edu.pe','Jr. Puno 468','ACTIVO','2025-03-03 05:00:00'),('PER-0113','71650505','DNI','71650505','PAIS-0001','AGUILAR RUIZ','JHOYSI','2004-11-19','F','932375067','jhoysi.aguilar@edu.pe','Calle Lima 579','ACTIVO','2025-03-04 05:00:00'),('PER-0114','75266084','DNI','75266084','PAIS-0001','LIPE PERALTA','BRIGIT SHOMARA','2006-02-14','F','943466178','brigit.lipe@edu.pe','Av. Floral 680','ACTIVO','2025-03-02 05:00:00'),('PER-0115','76804063','DNI','76804063','PAIS-0001','CHOQUEHUANCA CHOQUE','JOSE MANUEL','2000-06-30','M','954557289','jose.choquehuanca@edu.pe','Jr. Tacna 791','ACTIVO','2025-03-01 05:00:00'),('PER-0116','71044813','DNI','71044813','PAIS-0001','MAMANI OSCALLA','OSCAR PAUL','2001-09-05','M','965648390','oscar.mamani@edu.pe','Av. Moquegua 024','ACTIVO','2025-03-05 05:00:00'),('PER-0117','71584910','DNI','71584910','PAIS-0001','CLAVIJO UMIÑA','LIDYA MARICARMEN','2005-08-12','F','976739401','lidya.clavijo@edu.pe','Urb. Laykakota 135','ACTIVO','2025-03-03 05:00:00'),('PER-0118','76447673','DNI','76447673','PAIS-0001','CHAÑA CALIZAYA','RUSS PHAUL HENRY','2003-05-21','M','987820512','russ.chaña@edu.pe','Jr. Huancané 246','ACTIVO','2025-03-02 05:00:00'),('PER-0119','76759825','DNI','76759825','PAIS-0001','CCOSI MAMANI','MILAGROS','2004-12-03','F','998911623','milagros.ccosi@edu.pe','Av. Arequipa 357','ACTIVO','2025-03-01 05:00:00'),('PER-0120','73601505','DNI','73601505','PAIS-0001','ANDIA QUILLA','NAIN','2006-05-17','F','909002734','nain.andia@edu.pe','Calle Melgar 468','ACTIVO','2025-03-04 05:00:00'),('PER-0121','73714466','DNI','73714466','PAIS-0001','MACHICADO RAMOS','CLINTON','2002-05-14','M','910293848','clinton.machicado@edu.pe','Jr. Puno 220','ACTIVO','2025-03-01 05:00:00'),('PER-0122','75374510','DNI','75374510','PAIS-0001','PAXI APAZA','JHORDY CESAR','2003-09-21','M','921384957','jhordy.paxi@edu.pe','Jr. Puno 961','ACTIVO','2025-03-02 05:00:00'),('PER-0123','73770121','DNI','73770121','PAIS-0001','LEQQUE QUISPE','YULISA','2005-06-06','F','932475068','yulisa.leqque@edu.pe','Jr. Moquegua 146','ACTIVO','2025-03-03 05:00:00'),('PER-0124','72455174','DNI','72455174','PAIS-0001','ONOFRE CONDORI','ROCIO PAOLA','2004-04-15','F','943566179','rocio.onofre@edu.pe','Jr. Libertad 965','ACTIVO','2025-03-01 05:00:00'),('PER-0125','73871923','DNI','73871923','PAIS-0001','COANQUI APAZA','DAVID FABRICIO','2002-05-18','M','954657290','david.coanqui@edu.pe','Jr. Moquegua 452','ACTIVO','2025-03-04 05:00:00'),('PER-0126','75803316','DNI','75803316','PAIS-0001','LIMA TICUÑA','MAREVA DUHAMELL','2005-05-16','F','965748391','mareva.lima@edu.pe','Jr. Puno 604','ACTIVO','2025-03-02 05:00:00'),('PER-0127','74243098','DNI','74243098','PAIS-0001','MESTAS GOMEZ','YOHEL ANTHONY','2004-01-14','M','976839402','yohel.mestas@edu.pe','Jr. Cajamarca 647','ACTIVO','2025-03-01 05:00:00'),('PER-0128','76592845','DNI','76592845','PAIS-0001','VILLASANTE ASILLO','EVELIN PATRICIA','2003-04-27','F','987920513','evelin.villasante@edu.pe','Jr. Libertad 129','ACTIVO','2025-03-03 05:00:00'),('PER-0129','72557016','DNI','72557016','PAIS-0001','COAQUIRA TACCA','YULIANA','2006-04-19','F','998011624','yuliana.coaquiratacca@edu.pe','Jr. Puno 527','ACTIVO','2025-03-02 05:00:00'),('PER-0130','75670665','DNI','75670665','PAIS-0001','APAZA PALOMINO','RONY REYNALDO','2000-06-13','M','909102735','rony.apaza@edu.pe','Jr. Cajamarca 914','ACTIVO','2025-03-01 05:00:00'),('PER-0131','75008103','DNI','75008103','PAIS-0001','MAMANI MAMANI','JHETSY','2005-11-07','F','910293849','jhetsy.mamani@edu.pe','Jr. Cajamarca 741','ACTIVO','2025-03-04 05:00:00'),('PER-0132','74377145','DNI','74377145','PAIS-0001','HUISA MAMANI','DARWIN ROMARIO','2003-04-05','M','921384958','darwin.huisa@edu.pe','Jr. Libertad 660','ACTIVO','2025-03-02 05:00:00'),('PER-0133','77344260','DNI','77344260','PAIS-0001','PAJA YANAPA','GEORGINA','2004-01-14','F','932475069','georgina.paja@edu.pe','Jr. Cajamarca 599','ACTIVO','2025-03-01 05:00:00'),('PER-0134','73810246','DNI','73810246','PAIS-0001','SAMATA CONDORI','BRANDON','2005-11-07','M','943566180','brandon.samata@edu.pe','Jr. Puno 220','ACTIVO','2025-03-03 05:00:00'),('PER-0135','73273207','DNI','73273207','PAIS-0001','CALLO ARIAS','RIVALDO ALEXANDER','2001-06-27','M','954657291','rivaldo.callo@edu.pe','Jr. Puno 961','ACTIVO','2025-03-02 05:00:00'),('PER-0136','70497246','DNI','70497246','PAIS-0001','HUMPIRI NEIRA','RIVALDO','2005-09-21','M','965748392','rivaldo.humpiri@edu.pe','Jr. Moquegua 146','ACTIVO','2025-03-01 05:00:00'),('PER-0137','70186176','DNI','70186176','PAIS-0001','VILLALVA HALLASI','RICARDO DANTE','2005-06-06','M','976839403','ricardo.villalva@edu.pe','Jr. Libertad 965','ACTIVO','2025-03-04 05:00:00'),('PER-0138','76988729','DNI','76988729','PAIS-0001','GALINDO PARILLO','RICHARD ALFREDO','2000-05-18','M','987920514','richard.galindo@edu.pe','Jr. Moquegua 452','ACTIVO','2025-03-02 05:00:00'),('PER-0139','74126658','DNI','74126658','PAIS-0001','TUPA QUISPE','YOSHIE SUMMI','2000-05-16','F','998011625','yoshie.tupa@edu.pe','Jr. Puno 604','ACTIVO','2025-03-01 05:00:00'),('PER-0140','70808208','DNI','70808208','PAIS-0001','CRUZ SONCCO','CRISTIAN KEMY','2001-04-04','M','909102736','cristian.cruz@edu.pe','Jr. Cajamarca 647','ACTIVO','2025-03-03 05:00:00'),('PER-0141','71792382','DNI','71792382','PAIS-0001','CHOQUEHUANCA MOLLOCONDO','MARILIZ ANGIE','2002-05-18','F','910293850','mariliz.choquehuanca@edu.pe','Jr. Libertad 129','ACTIVO','2025-03-02 05:00:00'),('PER-0142','75136144','DNI','75136144','PAIS-0001','CONDORI GORDILLO','GLICERIA YANET','2005-05-02','F','921384959','gliceriao.condori@edu.pe','Jr. Puno 527','ACTIVO','2025-03-01 05:00:00'),('PER-0143','73651173','DNI','73651173','PAIS-0001','HUISA HANCCO','EDWAR RAUL','2001-04-19','M','932475070','edwar.huisa@edu.pe','Jr. Cajamarca 914','ACTIVO','2025-03-04 05:00:00'),('PER-0144','76028695','DNI','76028695','PAIS-0001','HUAYTA LAURA','CESAR ABUNDIO','2000-06-13','M','943566181','cesar.huayta@edu.pe','Jr. Cajamarca 741','ACTIVO','2025-03-02 05:00:00'),('PER-0145','77130562','DNI','77130562','PAIS-0001','GARCIA ENDARA','GUSTAVO EMERSON','2003-11-07','M','954657292','gustavo.garcia@edu.pe','Jr. Libertad 660','ACTIVO','2025-03-01 05:00:00'),('PER-0146','71488261','DNI','71488261','PAIS-0001','CHAMBI HUANCA','DENNIS ALBERTO','2004-04-05','M','965748393','dennis.chambi@edu.pe','Jr. Cajamarca 599','ACTIVO','2025-03-03 05:00:00'),('PER-0147','72101061','DNI','72101061','PAIS-0001','PEREZ MAMANI','KARLA JAZMIN','2005-08-19','F','976839404','karla.perez@edu.pe','Jr. Tacna 123','ACTIVO','2025-03-02 05:00:00'),('PER-0148','75221990','DNI','75221990','PAIS-0001','QUISPE APAZA','LUIS FELIPE','2003-07-11','M','987920515','luis.quispe@edu.pe','Av. Floral 789','ACTIVO','2025-03-01 05:00:00'),('PER-0149','74018173','DNI','74018173','PAIS-0001','RAMOS HUARACHI','MARTINA ERIKA','2004-12-01','F','998011626','martina.ramos@edu.pe','Calle Lima 456','ACTIVO','2025-03-04 05:00:00'),('PER-0150','71933258','DNI','71933258','PAIS-0001','SALAS MAMANI','BRUNO ALEX','2002-02-23','M','909102737','bruno.salas@edu.pe','Jr. Moquegua 801','ACTIVO','2025-03-02 05:00:00'),('PER-0151','74122493','DNI','74122493','PAIS-0001','CHURA QUISPE','VIDAL FRANK','2003-07-14','M','910293851','vidal.chura@edu.pe','Jr. Puno 123','ACTIVO','2025-03-01 05:00:00'),('PER-0152','73311238','DNI','73311238','PAIS-0001','MAMANI APAZA','ARLET SHARMELY','2005-02-22','F','921384960','arlet.mamani@edu.pe','Av. Floral 456','ACTIVO','2025-03-02 05:00:00'),('PER-0153','75251757','DNI','75251757','PAIS-0001','LAURA LIPE','JHOAN JESUS','2004-11-05','M','932475071','jhoan.laura@edu.pe','Calle Lima 789','ACTIVO','2025-03-01 05:00:00'),('PER-0154','73111597','DNI','73111597','PAIS-0001','UCHASARA PLATERO','CRHISTIAN OMAR','2002-08-19','M','943566182','christian.uchasara@edu.pe','Jr. Tacna 321','ACTIVO','2025-03-03 05:00:00'),('PER-0155','74562429','DNI','74562429','PAIS-0001','MACHACA ZAPANA','RUTH NELLY','2006-01-30','F','954657293','ruth.machaca@edu.pe','Av. Moquegua 654','ACTIVO','2025-03-01 05:00:00'),('PER-0156','71637339','DNI','71637339','PAIS-0001','BUSTINZA PILCO','JEFFERSON ALI','2001-05-12','M','965748394','jefferson.bustinza@edu.pe','Urb. Laykakota 987','ACTIVO','2025-03-04 05:00:00'),('PER-0157','73650854','DNI','73650854','PAIS-0001','PERALTA LARICO','SAYDA NERY','2005-09-08','F','976839405','sayda.peralta@edu.pe','Jr. Huancané 246','ACTIVO','2025-03-02 05:00:00'),('PER-0158','77687128','DNI','77687128','PAIS-0001','MURGA VILLALBA','MARIA GUADALUPE','2004-03-15','F','987920516','maria.murga@edu.pe','Av. Arequipa 135','ACTIVO','2025-03-01 05:00:00'),('PER-0159','73773543','DNI','73773543','PAIS-0001','MAMANI LEQQUE','MILTON CRISTIAN','2003-12-01','M','998011627','milton.mamani@edu.pe','Calle Melgar 864','ACTIVO','2025-03-05 05:00:00'),('PER-0160','75515444','DNI','75515444','PAIS-0001','TICAHUANCA CENTENO','LUIS ANDRES','2002-06-24','M','909102738','luis.ticahuanca@edu.pe','Jr. Ilo 975','ACTIVO','2025-03-02 05:00:00'),('PER-0161','74761011','DNI','74761011','PAIS-0001','YANA SUCAPUCA','CRISTHIAN ALEXIS','2005-10-11','M','910293852','cristhian.yana@edu.pe','Av. Simón Bolívar 357','ACTIVO','2025-03-01 05:00:00'),('PER-0162','76059180','DNI','76059180','PAIS-0001','MAMANI FLORES','FIDEL EDILBERTO','2000-11-19','M','921384961','fidel.mamani@edu.pe','Jr. Puno 468','ACTIVO','2025-03-03 05:00:00'),('PER-0163','74219474','DNI','74219474','PAIS-0001','HERENCIA CHAÑA','IMANOL CRISTOFFER','2006-04-05','M','932475072','imanl.herencia@edu.pe','Calle Lima 579','ACTIVO','2025-03-04 05:00:00'),('PER-0164','76282759','DNI','76282759','PAIS-0001','QUISPE MAMANI','MILAGROS','2004-07-22','F','943466183','milagros.quispe@edu.pe','Av. Floral 680','ACTIVO','2025-03-02 05:00:00'),('PER-0165','76274800','DNI','76274800','PAIS-0001','CUSI CHIPANA','JOSE LUIS','2001-08-30','M','954557294','jose.cusi@edu.pe','Jr. Tacna 791','ACTIVO','2025-03-01 05:00:00'),('PER-0166','76962716','DNI','76962716','PAIS-0001','HUAMAN ROQUE','EMILY ERIKA','2005-12-14','F','965648395','emily.huaman@edu.pe','Av. Moquegua 024','ACTIVO','2025-03-05 05:00:00'),('PER-0167','77045475','DNI','77045475','PAIS-0001','LIMACHI ESCOBAR','FLOR NINOSCA','2003-02-08','F','976739406','flor.limachi@edu.pe','Urb. Laykakota 135','ACTIVO','2025-03-03 05:00:00'),('PER-0168','71044815','DNI','71044815','PAIS-0001','ZAPANA HUILLCAHUAMAN','LEYDI KARINA','2004-05-17','F','987820517','leydi.zapana@edu.pe','Jr. Huancané 246','ACTIVO','2025-03-02 05:00:00'),('PER-0169','74531762','DNI','74531762','PAIS-0001','LLANO PACHACUTEC','PAÚL','2002-09-03','M','998911628','paul.llano@edu.pe','Av. Arequipa 357','ACTIVO','2025-03-01 05:00:00'),('PER-0170','75548202','DNI','75548202','PAIS-0001','LOPE TICONA','SANDRA MILUSKA','2005-01-26','F','909002739','sandra.lope@edu.pe','Calle Melgar 468','ACTIVO','2025-03-04 05:00:00'),('PER-0171','73884169','DNI','73884169','PAIS-0001','QUISPE ANCO','WILFORD RAHUL','2006-03-14','M','910293853','wilford.quispe@edu.pe','Jr. Puno 220','ACTIVO','2025-03-02 05:00:00'),('PER-0172','75576311','DNI','75576311','PAIS-0001','PILCO MAMANI','WAGNER YESIT','2000-10-05','M','921384962','wagner.pilco@edu.pe','Jr. Puno 961','ACTIVO','2025-03-01 05:00:00'),('PER-0173','75411292','DNI','75411292','PAIS-0001','GALVEZ ORTEGA','CRISTHIAN RENZO','2003-07-19','M','932475073','cristhian.galvez@edu.pe','Jr. Moquegua 146','ACTIVO','2025-03-03 05:00:00'),('PER-0174','75106564','DNI','75106564','PAIS-0001','MAMANI ROJAS','DAVID ALEXANDER','2004-11-30','M','943566184','david.mamani@edu.pe','Jr. Libertad 965','ACTIVO','2025-03-02 05:00:00'),('PER-0175','77093989','DNI','77093989','PAIS-0001','ORTEGA HUISA','ALEXA JUANA','2005-04-12','F','954657295','alexa.ortega@edu.pe','Jr. Moquegua 452','ACTIVO','2025-03-01 05:00:00'),('PER-0176','77037710','DNI','77037710','PAIS-0001','MAMANI PACOMPIA','LIZNAIDA','2002-08-08','F','965748396','liznaida.mamani@edu.pe','Jr. Puno 604','ACTIVO','2025-03-04 05:00:00'),('PER-0177','73819746','DNI','73819746','PAIS-0001','QUISPE QUISPE','SHAMELY ANGELES','2006-12-01','F','976839407','shamely.quispe@edu.pe','Jr. Cajamarca 647','ACTIVO','2025-03-02 05:00:00'),('PER-0178','72552222','DNI','72552222','PAIS-0001','PORTILLO LIVISI','ALDAIR CHRISTIAN','2001-06-18','M','987920518','aldaair.portillo@edu.pe','Jr. Libertad 129','ACTIVO','2025-03-01 05:00:00'),('PER-0179','70791529','DNI','70791529','PAIS-0001','YANQUE RIQUELME','ZELMIRA MADELEINE','2000-02-10','F','998011629','zelmira.yanque@edu.pe','Jr. Puno 527','ACTIVO','2025-03-03 05:00:00'),('PER-0180','46897964','DNI','46897964','PAIS-0001','OTAZU VILCA','MILVEN','2003-09-27','M','909102740','milven.otazu@edu.pe','Jr. Cajamarca 914','ACTIVO','2025-03-02 05:00:00'),('PER-0181','76507292','DNI','76507292','PAIS-0001','QUISPE BENAVENTE','DIANA CAROLINA','2004-01-14','F','910293854','diana.quispe@edu.pe','Jr. Cajamarca 741','ACTIVO','2025-03-01 05:00:00'),('PER-0182','73972360','DNI','73972360','PAIS-0001','CRUZ JAHUIRA','JAVIER ARMANDO','2005-05-21','M','921384963','javier.cruz@edu.pe','Jr. Libertad 660','ACTIVO','2025-03-04 05:00:00'),('PER-0183','75993257','DNI','75993257','PAIS-0001','MACHACA MELO','FERMIN SALVADOR','2002-11-03','M','932475074','fermin.machaca@edu.pe','Jr. Cajamarca 599','ACTIVO','2025-03-02 05:00:00'),('PER-0184','73417220','DNI','73417220','PAIS-0001','OCHOA CRUZ','FLOR BETZABE','2005-08-09','F','943566185','flor.ochoa@edu.pe','Jr. Tacna 123','ACTIVO','2025-03-01 05:00:00'),('PER-0185','74246213','DNI','74246213','PAIS-0001','ADUVIRI URUCHI','BEATRIZ LUZ JAKELINE','2006-02-14','F','954657296','beatriz.aduviri@edu.pe','Av. Floral 789','ACTIVO','2025-03-03 05:00:00'),('PER-0186','75706208','DNI','75706208','PAIS-0001','ARACAYO MAMANI','JHON MARCO','2000-07-11','M','965748397','jhon.aracayo@edu.pe','Calle Lima 456','ACTIVO','2025-03-02 05:00:00'),('PER-0187','73266597','DNI','73266597','PAIS-0001','SALAS APAZA','LINDSAY GREICY','2004-04-17','F','976839408','lindsay.salas@edu.pe','Jr. Moquegua 801','ACTIVO','2025-03-01 05:00:00'),('PER-0188','73450799','DNI','73450799','PAIS-0001','ZAPANA BETANZOS','WILLY YHONY','2003-10-25','M','987920519','willy.zapana@edu.pe','Av. Titicaca 101','ACTIVO','2025-03-04 05:00:00'),('PER-0189','74440561','DNI','74440561','PAIS-0001','APAZA COLQUE','JUAN MIGUEL','2001-12-07','M','998011630','juan.apaza2@edu.pe','Jr. Lampa 202','ACTIVO','2025-03-02 05:00:00'),('PER-0190','77025693','DNI','77025693','PAIS-0001','LUPACA MAQUERA','JEAN CARLOS','2002-03-19','M','909102741','jean.lupaca@edu.pe','Av. Manco Cápac 303','ACTIVO','2025-03-01 05:00:00'),('PER-0191','72735151','DNI','72735151','PAIS-0001','ROJAS CASTRO','DIANA LIZET','2005-06-28','F','910293855','diana.rojas@edu.pe','Calle Huancané 404','ACTIVO','2025-03-03 05:00:00'),('PER-0192','73331004','DNI','73331004','PAIS-0001','TORRES PAREDES','EYLING GRISSEL','2004-09-14','F','921384964','eyling.torres@edu.pe','Jr. Puno 999','ACTIVO','2025-03-02 05:00:00'),('PER-0193','71083894','DNI','71083894','PAIS-0001','CHOQUECONDO QUISPE','DENYS ROMARIO','2003-01-30','M','932475075','denys.choquecondo@edu.pe','Av. Floral 111','ACTIVO','2025-03-01 05:00:00'),('PER-0194','76536017','DNI','76536017','PAIS-0001','ZELA PARIAPAZA','JEAN CARLOS','2000-05-04','M','943466186','jean.zela@edu.pe','Calle Ilo 222','ACTIVO','2025-03-04 05:00:00'),('PER-0195','73523027','DNI','73523027','PAIS-0001','MAMANI SUASACA','ABEL YEIMI','2006-08-12','M','954557297','abel.mamani@edu.pe','Jr. Tacna 333','ACTIVO','2025-03-02 05:00:00'),('PER-0196','77351699','DNI','77351699','PAIS-0001','PACOMPIA SUPO','ALEX ALEXANDER','2001-03-22','M','965648398','alex.pacompiasupo@edu.pe','Av. Arequipa 444','ACTIVO','2025-03-01 05:00:00'),('PER-0197','71868361','DNI','71868361','PAIS-0001','CCASO CCOYA','PAUL ALAIN','2005-11-15','M','976739409','paul.ccaso@edu.pe','Calle Melgar 555','ACTIVO','2025-03-03 05:00:00'),('PER-0198','76947280','DNI','76947280','PAIS-0001','CONDORI HANCCO','YUDITH SUSAN','2004-02-28','F','987820520','yudith.condori@edu.pe','Jr. Puno 666','ACTIVO','2025-03-02 05:00:00'),('PER-0199','75903985','DNI','75903985','PAIS-0001','CUTIPA QUISO','ROSMERY','2002-07-09','F','998911631','rosmery.cutipa@edu.pe','Av. Simón Bolívar 777','ACTIVO','2025-03-01 05:00:00'),('PER-0200','73059171','DNI','73059171','PAIS-0001','PARI ZURITA','ALEIDA ZOAR','2003-05-16','F','909002742','aleida.pari@edu.pe','Urb. Laykakota 888','ACTIVO','2025-03-04 05:00:00'),('PER-0201','74829344','DNI','74829344','PAIS-0001','HUANCA APAZA','JHOSELIN','2005-04-18','F','910293856','jhoselin.huanca@edu.pe','Jr. Puno 101','ACTIVO','2025-03-01 05:00:00'),('PER-0202','76012358','DNI','76012358','PAIS-0001','MAMANI CHAVEZ','CRISTHIAN ALEJANDRO','2003-09-12','M','921384965','cristhian.mamani@edu.pe','Av. Titicaca 202','ACTIVO','2025-03-02 05:00:00'),('PER-0203','73540982','DNI','73540982','PAIS-0001','QUISPE CAYETANO','LUCERO MARIBEL','2004-07-30','F','932475076','lucero.quispe@edu.pe','Calle Huancané 303','ACTIVO','2025-03-01 05:00:00'),('PER-0204','75128347','DNI','75128347','PAIS-0001','SALAZAR VARGAS','DANIEL ALEXIS','2002-11-25','M','943566187','daniel.salazar@edu.pe','Jr. Lampa 404','ACTIVO','2025-03-03 05:00:00'),('PER-0205','77021456','DNI','77021456','PAIS-0001','TORRES MAMANI','YULIANA ROSARIO','2006-02-14','F','954657298','yuliana.torres@edu.pe','Av. Manco Cápac 505','ACTIVO','2025-03-01 05:00:00'),('PER-0206','72493881','DNI','72493881','PAIS-0001','BRAVO APAZA','GABRIEL EDUARDO','2001-08-07','M','965748399','gabriel.bravo@edu.pe','Calle Ilo 606','ACTIVO','2025-03-04 05:00:00'),('PER-0207','76230914','DNI','76230914','PAIS-0001','LOPEZ HUARACHI','KARLA VANESA','2005-12-03','F','976839410','karla.lopez@edu.pe','Jr. Puno 707','ACTIVO','2025-03-02 05:00:00'),('PER-0208','74019283','DNI','74019283','PAIS-0001','FLORES MACHACA','JHOEL ALEXANDER','2000-05-19','M','987920521','jhoel.flores@edu.pe','Av. Floral 808','ACTIVO','2025-03-01 05:00:00'),('PER-0209','75839201','DNI','75839201','PAIS-0001','CABRERA QUISPE','ALEJANDRA SOFIA','2004-03-11','F','998011632','alejandra.cabrera@edu.pe','Calle Lima 909','ACTIVO','2025-03-05 05:00:00'),('PER-0210','71928374','DNI','71928374','PAIS-0001','RAMOS GUTIERREZ','RODRIGO MARTIN','2003-10-22','M','909102743','rodrigo.ramos@edu.pe','Jr. Tacna 110','ACTIVO','2025-03-02 05:00:00'),('PER-0211','76482910','DNI','76482910','PAIS-0001','PERALTA MAMANI','VALERIA MILAGROS','2005-01-28','F','910293857','valeria.peralta@edu.pe','Av. Moquegua 211','ACTIVO','2025-03-01 05:00:00'),('PER-0212','73829104','DNI','73829104','PAIS-0001','HUARACHI APAZA','SEBASTIAN ENRIQUE','2002-06-14','M','921384966','sebastian.huarachi@edu.pe','Jr. Huancané 312','ACTIVO','2025-03-03 05:00:00'),('PER-0213','75019283','DNI','75019283','PAIS-0001','ZAPATA QUISPE','NATALIA FERNANDA','2006-09-05','F','932475077','natalia.zapata@edu.pe','Urb. Laykakota 413','ACTIVO','2025-03-04 05:00:00'),('PER-0214','72918273','DNI','72918273','PAIS-0001','MENDOZA CHURA','JULIAN ANDRES','2001-12-17','M','943466188','julian.mendoza@edu.pe','Av. Arequipa 514','ACTIVO','2025-03-02 05:00:00'),('PER-0215','77102938','DNI','77102938','PAIS-0001','VARGAS MAMANI','LIZBETH JANETH','2004-08-22','F','954557299','lizbeth.vargas@edu.pe','Calle Melgar 615','ACTIVO','2025-03-01 05:00:00'),('PER-0216','74029183','DNI','74029183','PAIS-0001','ROJAS APAZA','MARTIN ALEJANDRO','2003-04-15','M','965648400','martin.rojas@edu.pe','Jr. Puno 716','ACTIVO','2025-03-03 05:00:00'),('PER-0217','75928103','DNI','75928103','PAIS-0001','CUEVA MACHACA','JESSICA PATRICIA','2005-11-09','F','976739411','jessica.cueva@edu.pe','Av. Simón Bolívar 817','ACTIVO','2025-03-02 05:00:00'),('PER-0218','73019283','DNI','73019283','PAIS-0001','ORTEGA QUISPE','CARLOS ALBERTO','2000-07-27','M','987820522','carlos.ortega@edu.pe','Jr. Cajamarca 918','ACTIVO','2025-03-01 05:00:00'),('PER-0219','76102938','DNI','76102938','PAIS-0001','SANCHEZ MAMANI','DANIELA MARGARITA','2006-03-12','F','998911633','daniela.sanchez@edu.pe','Calle Ilo 019','ACTIVO','2025-03-04 05:00:00'),('PER-0220','72019283','DNI','72019283','PAIS-0001','GARCIA HUARACHI','EDGAR RICARDO','2002-01-30','M','909002744','edgar.garcia@edu.pe','Av. Titicaca 120','ACTIVO','2025-03-02 05:00:00'),('PER-0221','75201928','DNI','75201928','PAIS-0001','MAMANI PAREDES','FABIOLA LUCIA','2004-05-16','F','910293858','fabriola.mamani@edu.pe','Jr. Lampa 221','ACTIVO','2025-03-01 05:00:00'),('PER-0222','74102938','DNI','74102938','PAIS-0001','QUISPE TORRES','WILMER ALEX','2003-02-19','M','921384967','wilmer.quispe@edu.pe','Av. Manco Cápac 322','ACTIVO','2025-03-03 05:00:00'),('PER-0223','76301928','DNI','76301928','PAIS-0001','APAZA BRAVO','LUCIANA BELEN','2005-08-07','F','932475078','luciana.apaza@edu.pe','Calle Huancané 423','ACTIVO','2025-03-04 05:00:00'),('PER-0224','73201928','DNI','73201928','PAIS-0001','HERRERA MAMANI','RICARDO JOSE','2001-09-14','M','943466189','ricardo.herrera@edu.pe','Jr. Puno 524','ACTIVO','2025-03-02 05:00:00'),('PER-0225','75401928','DNI','75401928','PAIS-0001','MACHACA LOPEZ','VANESSA ROSA','2006-12-01','F','954557300','vanessa.machaca@edu.pe','Av. Floral 625','ACTIVO','2025-03-01 05:00:00'),('PER-0226','74501928','DNI','74501928','PAIS-0001','CHAVEZ QUISPE','ALEXIS MANUEL','2000-11-23','M','965648401','alexis.chavez@edu.pe','Calle Lima 726','ACTIVO','2025-03-03 05:00:00'),('PER-0227','76701928','DNI','76701928','PAIS-0001','VARGAS APAZA','SILVIA MARIA','2004-06-18','F','976739412','silvia.vargas@edu.pe','Jr. Tacna 827','ACTIVO','2025-03-02 05:00:00'),('PER-0228','73401928','DNI','73401928','PAIS-0001','FLORES MAMANI','JORGE LUIS','2002-04-05','M','987820523','jorge.flores@edu.pe','Av. Moquegua 928','ACTIVO','2025-03-01 05:00:00'),('PER-0229','75801928','DNI','75801928','PAIS-0001','TORRES HUARACHI','GABRIELA FERNANDA','2005-10-12','F','998911634','gabriela.torres@edu.pe','Urb. Laykakota 029','ACTIVO','2025-03-04 05:00:00'),('PER-0230','74901928','DNI','74901928','PAIS-0001','ROJAS MACHACA','WALTER ENRIQUE','2003-07-29','M','909002745','walter.rojas@edu.pe','Av. Arequipa 130','ACTIVO','2025-03-02 05:00:00'),('PER-0231','76010293','DNI','76010293','PAIS-0001','MAMANI CUEVA','DIANA ELIZABETH','2006-01-20','F','910293859','diana.mamani@edu.pe','Calle Melgar 231','ACTIVO','2025-03-01 05:00:00'),('PER-0232','73102938','DNI','73102938','PAIS-0001','APAZA GARCIA','LUIS FERNANDO','2001-05-11','M','921384968','luis.apaza@edu.pe','Jr. Puno 332','ACTIVO','2025-03-03 05:00:00'),('PER-0233','75210293','DNI','75210293','PAIS-0001','QUISPE SANCHEZ','MARTHA ELENA','2004-12-03','F','932475079','martha.quispe@edu.pe','Av. Simón Bolívar 433','ACTIVO','2025-03-04 05:00:00'),('PER-0234','74310293','DNI','74310293','PAIS-0001','MACHACA ORTEGA','CRISTIAN DAVID','2002-08-17','M','943466190','cristian.machaca@edu.pe','Jr. Cajamarca 534','ACTIVO','2025-03-02 05:00:00'),('PER-0235','76410293','DNI','76410293','PAIS-0001','HUARACHI MAMANI','KAREN LUCRECIA','2005-02-24','F','954557301','karen.huarachi@edu.pe','Calle Ilo 635','ACTIVO','2025-03-01 05:00:00'),('PER-0236','73510293','DNI','73510293','PAIS-0001','LOPEZ QUISPE','FERNANDO JOSE','2000-10-09','M','965648402','fernando.lopez@edu.pe','Av. Titicaca 736','ACTIVO','2025-03-03 05:00:00'),('PER-0237','75610293','DNI','75610293','PAIS-0001','SANCHEZ APAZA','MARIA DEL CARMEN','2006-07-15','F','976739413','maria.sanchez@edu.pe','Jr. Lampa 837','ACTIVO','2025-03-02 05:00:00'),('PER-0238','74710293','DNI','74710293','PAIS-0001','GUTIERREZ MAMANI','RAUL EDUARDO','2003-01-18','M','987820524','raul.gutierrez@edu.pe','Av. Manco Cápac 938','ACTIVO','2025-03-01 05:00:00'),('PER-0239','76810293','DNI','76810293','PAIS-0001','PAREDES CHAVEZ','PATRICIA ANGELA','2004-09-27','F','998911635','patricia.paredes@edu.pe','Calle Huancané 039','ACTIVO','2025-03-04 05:00:00'),('PER-0240','73910293','DNI','73910293','PAIS-0001','BRAVO TORRES','JUAN PABLO','2001-03-14','M','909002746','juan.bravo@edu.pe','Jr. Puno 140','ACTIVO','2025-03-02 05:00:00'),('PER-0241','75020193','DNI','75020193','PAIS-0001','MAMANI FLORES','SANDRA LUCIA','2005-11-30','F','910293860','sandra.mamani@edu.pe','Av. Floral 241','ACTIVO','2025-03-01 05:00:00'),('PER-0242','74120193','DNI','74120193','PAIS-0001','QUISPE VARGAS','MIGUEL ANGEL','2002-06-21','M','921384969','miguel.quispe@edu.pe','Calle Lima 342','ACTIVO','2025-03-03 05:00:00'),('PER-0243','76220193','DNI','76220193','PAIS-0001','APAZA ROJAS','LUCIA ISABEL','2006-04-08','F','932475080','lucia.apaza@edu.pe','Jr. Tacna 443','ACTIVO','2025-03-04 05:00:00'),('PER-0244','73320193','DNI','73320193','PAIS-0001','MACHACA GARCIA','EDUARDO ALEJANDRO','2000-12-15','M','943466191','eduardo.machaca@edu.pe','Av. Moquegua 544','ACTIVO','2025-03-02 05:00:00'),('PER-0245','75420193','DNI','75420193','PAIS-0001','HUARACHI QUISPE','CARMEN ROSA','2004-02-19','F','954557302','carmen.huarachi@edu.pe','Urb. Laykakota 645','ACTIVO','2025-03-01 05:00:00'),('PER-0246','74520193','DNI','74520193','PAIS-0001','LOPEZ MAMANI','JORGE ALBERTO','2003-08-26','M','965648403','jorge.lopez@edu.pe','Av. Arequipa 746','ACTIVO','2025-03-03 05:00:00'),('PER-0247','76620193','DNI','76620193','PAIS-0001','SANCHEZ BRAVO','VERONICA PATRICIA','2005-07-04','F','976739414','veronica.sanchez@edu.pe','Calle Melgar 847','ACTIVO','2025-03-02 05:00:00'),('PER-0248','73720193','DNI','73720193','PAIS-0001','TORRES APAZA','HUGO RAFAEL','2001-01-12','M','987820525','hugo.torres@edu.pe','Jr. Puno 948','ACTIVO','2025-03-01 05:00:00'),('PER-0249','75820193','DNI','75820193','PAIS-0001','GARCIA MACHACA','MIRIAM ESTER','2006-10-17','F','998911636','miriam.garcia@edu.pe','Av. Simón Bolívar 049','ACTIVO','2025-03-04 05:00:00'),('PER-0250','74920193','DNI','74920193','PAIS-0001','QUISPE HERRERA','ALEJANDRO JOSE','2002-05-23','M','909002747','alejandro.quispe@edu.pe','Jr. Cajamarca 150','ACTIVO','2025-03-02 05:00:00'),('PER-0251','76030192','DNI','76030192','PAIS-0001','MAMANI LOPEZ','GLORIA LUCIA','2004-11-10','F','910293861','gloria.mamani@edu.pe','Calle Ilo 251','ACTIVO','2025-03-01 05:00:00'),('PER-0252','73130192','DNI','73130192','PAIS-0001','APAZA SANCHEZ','DANIEL ALBERTO','2000-04-05','M','921384970','daniel.apaza@edu.pe','Av. Titicaca 352','ACTIVO','2025-03-03 05:00:00'),('PER-0253','75230192','DNI','75230192','PAIS-0001','VARGAS QUISPE','SILVIA FERNANDA','2005-09-14','F','932475081','silvia.vargas2@edu.pe','Jr. Lampa 453','ACTIVO','2025-03-04 05:00:00'),('PER-0254','74330192','DNI','74330192','PAIS-0001','ROJAS MAMANI','RICARDO ANDRES','2003-03-22','M','943466192','ricardo.rojas@edu.pe','Av. Manco Cápac 554','ACTIVO','2025-03-02 05:00:00'),('PER-0255','76430192','DNI','76430192','PAIS-0001','CHAVEZ APAZA','NATALIA PAOLA','2006-12-28','F','954557303','natalia.chavez@edu.pe','Calle Huancané 655','ACTIVO','2025-03-01 05:00:00'),('PER-0256','73530192','DNI','73530192','PAIS-0001','GUTIERREZ TORRES','LUIS MANUEL','2001-07-19','M','965648404','luis.gutierrez@edu.pe','Jr. Puno 756','ACTIVO','2025-03-03 05:00:00'),('PER-0257','75630192','DNI','75630192','PAIS-0001','MACHACA BRAVO','LUCY JANETH','2004-01-07','F','976739415','lucy.machaca@edu.pe','Av. Floral 857','ACTIVO','2025-03-02 05:00:00'),('PER-0258','74730192','DNI','74730192','PAIS-0001','HUARACHI LOPEZ','CARLOS DANIEL','2002-10-15','M','987820526','carlos.huarachi@edu.pe','Calle Lima 958','ACTIVO','2025-03-01 05:00:00'),('PER-0259','76830192','DNI','76830192','PAIS-0001','SANCHEZ MACHACA','JENNY ROSA','2005-06-20','F','998911637','jenny.sanchez@edu.pe','Jr. Tacna 059','ACTIVO','2025-03-04 05:00:00'),('PER-0260','73930192','DNI','73930192','PAIS-0001','QUISPE GARCIA','FERNANDO DAVID','2000-02-28','M','909002748','fernando.quispe@edu.pe','Av. Moquegua 160','ACTIVO','2025-03-02 05:00:00'),('PER-0261','75040192','DNI','75040192','PAIS-0001','MAMANI VARGAS','DIANA LUCERO','2006-08-09','F','910293862','diana.mamani2@edu.pe','Urb. Laykakota 261','ACTIVO','2025-03-01 05:00:00'),('PER-0262','74140192','DNI','74140192','PAIS-0001','APAZA ROJAS','JULIO CESAR','2003-05-14','M','921384971','julio.apaza@edu.pe','Av. Arequipa 362','ACTIVO','2025-03-03 05:00:00'),('PER-0263','76240192','DNI','76240192','PAIS-0001','TORRES QUISPE','MARTINA LUCRECIA','2004-10-23','F','932475082','martina.torres@edu.pe','Calle Melgar 463','ACTIVO','2025-03-04 05:00:00'),('PER-0264','73340192','DNI','73340192','PAIS-0001','LOPEZ MAMANI','ALEXIS ROBERTO','2001-09-06','M','943466193','alexis.lopez@edu.pe','Jr. Puno 564','ACTIVO','2025-03-02 05:00:00'),('PER-0265','75440192','DNI','75440192','PAIS-0001','BRAVO APAZA','SANDRA ELENA','2005-03-18','F','954557304','sandra.bravo@edu.pe','Av. Simón Bolívar 665','ACTIVO','2025-03-01 05:00:00'),('PER-0266','74540192','DNI','74540192','PAIS-0001','GARCIA MACHACA','WILFREDO JOSE','2002-07-12','M','965648405','wilfredo.garcia@edu.pe','Jr. Cajamarca 766','ACTIVO','2025-03-03 05:00:00'),('PER-0267','76640192','DNI','76640192','PAIS-0001','HUARACHI SANCHEZ','LUCIA MARIBEL','2006-01-30','F','976739416','lucia.huarachi@edu.pe','Calle Ilo 867','ACTIVO','2025-03-02 05:00:00'),('PER-0268','73740192','DNI','73740192','PAIS-0001','MAMANI TORRES','RAFAEL EDUARDO','2000-11-04','M','987820527','rafael.mamani@edu.pe','Av. Titicaca 968','ACTIVO','2025-03-01 05:00:00'),('PER-0269','75840192','DNI','75840192','PAIS-0001','QUISPE LOPEZ','PATRICIA LUCIA','2004-12-17','F','998911638','patricia.quispe@edu.pe','Jr. Lampa 069','ACTIVO','2025-03-04 05:00:00'),('PER-0270','74940192','DNI','74940192','PAIS-0001','APAZA BRAVO','JORGE RAFAEL','2003-06-21','M','909002749','jorge.apaza@edu.pe','Av. Manco Cápac 170','ACTIVO','2025-03-02 05:00:00'),('PER-0271','76050192','DNI','76050192','PAIS-0001','VARGAS GARCIA','VERONICA ESTHER','2005-09-08','F','910293863','veronica.vargas@edu.pe','Calle Huancané 271','ACTIVO','2025-03-01 05:00:00'),('PER-0272','73150192','DNI','73150192','PAIS-0001','MACHACA HUARACHI','LUIS FABIÁN','2001-04-15','M','921384972','luis.machaca@edu.pe','Jr. Puno 372','ACTIVO','2025-03-03 05:00:00'),('PER-0273','75250192','DNI','75250192','PAIS-0001','ROJAS MAMANI','KARLA BELEN','2006-02-27','F','932475083','karla.rojas@edu.pe','Av. Floral 473','ACTIVO','2025-03-04 05:00:00'),('PER-0274','74350192','DNI','74350192','PAIS-0001','SANCHEZ QUISPE','EDGAR ALEJANDRO','2002-08-10','M','943466194','edgar.sanchez@edu.pe','Calle Lima 574','ACTIVO','2025-03-02 05:00:00'),('PER-0275','76450192','DNI','76450192','PAIS-0001','TORRES APAZA','MIRIAM LUCIA','2004-05-13','F','954557305','miriam.torres@edu.pe','Jr. Tacna 675','ACTIVO','2025-03-01 05:00:00'),('PER-0276','73550192','DNI','73550192','PAIS-0001','LOPEZ BRAVO','DANIEL ESTEBAN','2000-10-22','M','965648406','daniel.lopez@edu.pe','Av. Moquegua 776','ACTIVO','2025-03-03 05:00:00'),('PER-0277','75650192','DNI','75650192','PAIS-0001','GARCIA MACHACA','SILVIA ROSA','2005-12-05','F','976739417','silvia.garcia@edu.pe','Urb. Laykakota 877','ACTIVO','2025-03-02 05:00:00'),('PER-0278','74750192','DNI','74750192','PAIS-0001','HUARACHI TORRES','MIGUEL ANGEL','2003-01-29','M','987820528','miguel.huarachi@edu.pe','Av. Arequipa 978','ACTIVO','2025-03-01 05:00:00'),('PER-0279','76850192','DNI','76850192','PAIS-0001','MAMANI SANCHEZ','LUCERO PAOLA','2006-07-18','F','998911639','lucero.mamani@edu.pe','Calle Melgar 079','ACTIVO','2025-03-04 05:00:00'),('PER-0280','73950192','DNI','73950192','PAIS-0001','QUISPE LOPEZ','ALEJANDRO MANUEL','2001-06-14','M','909002750','alejandro.quispe2@edu.pe','Jr. Puno 180','ACTIVO','2025-03-02 05:00:00'),('PER-0281','75060192','DNI','75060192','PAIS-0001','APAZA GARCIA','GLORIA NELLY','2004-03-22','F','910293864','gloria.apaza@edu.pe','Av. Simón Bolívar 281','ACTIVO','2025-03-01 05:00:00'),('PER-0282','74160192','DNI','74160192','PAIS-0001','BRAVO MACHACA','RICARDO JOSE','2002-09-17','M','921384973','ricardo.bravo@edu.pe','Jr. Cajamarca 382','ACTIVO','2025-03-03 05:00:00'),('PER-0283','76260192','DNI','76260192','PAIS-0001','VARGAS HUARACHI','DIANA FERNANDA','2005-11-06','F','932475084','diana.vargas@edu.pe','Calle Ilo 483','ACTIVO','2025-03-04 05:00:00'),('PER-0284','73360192','DNI','73360192','PAIS-0001','MAMANI TORRES','JORGE LUIS','2000-01-30','M','943466195','jorge.mamani@edu.pe','Av. Titicaca 584','ACTIVO','2025-03-02 05:00:00'),('PER-0285','75460192','DNI','75460192','PAIS-0001','SANCHEZ APAZA','LUCIA BELEN','2006-05-14','F','954557306','lucia.sanchez@edu.pe','Jr. Lampa 685','ACTIVO','2025-03-01 05:00:00'),('PER-0286','74560192','DNI','74560192','PAIS-0001','ROJAS QUISPE','FERNANDO ALBERTO','2003-08-25','M','965648407','fernando.rojas@edu.pe','Av. Manco Cápac 786','ACTIVO','2025-03-03 05:00:00'),('PER-0287','76660192','DNI','76660192','PAIS-0001','LOPEZ BRAVO','MARTHA ROSA','2004-10-09','F','976739418','martha.lopez@edu.pe','Calle Huancané 887','ACTIVO','2025-03-02 05:00:00'),('PER-0288','73760192','DNI','73760192','PAIS-0001','GARCIA MACHACA','EDUARDO RAFAEL','2001-12-12','M','987820529','eduardo.garcia@edu.pe','Jr. Puno 988','ACTIVO','2025-03-01 05:00:00'),('PER-0289','75860192','DNI','75860192','PAIS-0001','HUARACHI SANCHEZ','SANDRA LUCRECIA','2005-02-18','F','998911640','sandra.huarachi@edu.pe','Av. Floral 089','ACTIVO','2025-03-04 05:00:00'),('PER-0290','74960192','DNI','74960192','PAIS-0001','MAMANI TORRES','LUIS ALEJANDRO','2002-04-25','M','909002751','luis.mamani2@edu.pe','Calle Lima 190','ACTIVO','2025-03-02 05:00:00'),('PER-0291','76070192','DNI','76070192','PAIS-0001','QUISPE LOPEZ','PATRICIA JANETH','2006-09-30','F','910293865','patricia.quispe2@edu.pe','Jr. Tacna 291','ACTIVO','2025-03-01 05:00:00'),('PER-0292','73170192','DNI','73170192','PAIS-0001','APAZA BRAVO','CARLOS DANIEL','2000-07-08','M','921384974','carlos.apaza@edu.pe','Av. Moquegua 392','ACTIVO','2025-03-03 05:00:00'),('PER-0293','75270192','DNI','75270192','PAIS-0001','VARGAS GARCIA','LUCERO FERNANDA','2004-01-16','F','932475085','lucero.vargas@edu.pe','Urb. Laykakota 493','ACTIVO','2025-03-04 05:00:00'),('PER-0294','74370192','DNI','74370192','PAIS-0001','MACHACA HUARACHI','WILMER JOSE','2003-05-22','M','943466196','wilmer.machaca@edu.pe','Av. Arequipa 594','ACTIVO','2025-03-02 05:00:00'),('PER-0295','76470192','DNI','76470192','PAIS-0001','SANCHEZ MAMANI','KAREN LUCIA','2005-08-11','F','954557307','karen.sanchez@edu.pe','Calle Melgar 695','ACTIVO','2025-03-01 05:00:00'),('PER-0296','73570192','DNI','73570192','PAIS-0001','TORRES QUISPE','RAUL EDUARDO','2001-10-19','M','965648408','raul.torres@edu.pe','Jr. Puno 796','ACTIVO','2025-03-03 05:00:00'),('PER-0297','75670192','DNI','75670192','PAIS-0001','LOPEZ APAZA','VERONICA ESTHER','2006-11-04','F','976739419','veronica.lopez@edu.pe','Av. Simón Bolívar 897','ACTIVO','2025-03-02 05:00:00'),('PER-0298','74770192','DNI','74770192','PAIS-0001','BRAVO MACHACA','JULIO CESAR','2002-02-15','M','987820530','julio.bravo@edu.pe','Jr. Cajamarca 998','ACTIVO','2025-03-01 05:00:00'),('PER-0299','76870192','DNI','76870192','PAIS-0001','GARCIA TORRES','DIANA LUCERO','2004-07-23','F','998911641','diana.garcia@edu.pe','Calle Ilo 099','ACTIVO','2025-03-04 05:00:00'),('PER-0300','73970192','DNI','73970192','PAIS-0001','HUARACHI SANCHEZ','MIGUEL ANGEL','2000-09-10','M','909002752','miguel.huarachi2@edu.pe','Av. Titicaca 100','ACTIVO','2025-03-02 05:00:00'),('PER-0301','74070192','DNI','74070192','PAIS-0001','MAMANI QUISPE','JHOEL ALEXIS','2003-04-12','M','910293866','jhoel.mamani@edu.pe','Jr. Puno 101','ACTIVO','2025-03-01 05:00:00'),('PER-0302','76170192','DNI','76170192','PAIS-0001','APAZA LOPEZ','LUCIA MARIBEL','2005-06-18','F','921384975','lucia.apaza2@edu.pe','Av. Titicaca 202','ACTIVO','2025-03-02 05:00:00'),('PER-0303','73270192','DNI','73270192','PAIS-0001','TORRES BRAVO','RICARDO FERNANDO','2002-09-27','M','932475086','ricardo.torres@edu.pe','Calle Huancané 303','ACTIVO','2025-03-01 05:00:00'),('PER-0304','75370192','DNI','75370192','PAIS-0001','GARCIA MACHACA','SILVIA PATRICIA','2004-11-05','F','943566197','silvia.garcia2@edu.pe','Jr. Lampa 404','ACTIVO','2025-03-03 05:00:00'),('PER-0305','74470192','DNI','74470192','PAIS-0001','HUARACHI VARGAS','ALEJANDRO JOSE','2001-01-14','M','954657308','alejandro.huarachi@edu.pe','Av. Manco Cápac 505','ACTIVO','2025-03-01 05:00:00'),('PER-0306','76570192','DNI','76570192','PAIS-0001','SANCHEZ APAZA','KAREN ESTHER','2006-03-22','F','965748409','karen.sanchez2@edu.pe','Calle Ilo 606','ACTIVO','2025-03-04 05:00:00'),('PER-0307','73670192','DNI','73670192','PAIS-0001','ROJAS TORRES','LUIS MANUEL','2000-05-30','M','976839420','luis.rojas@edu.pe','Jr. Puno 707','ACTIVO','2025-03-02 05:00:00'),('PER-0308','75770192','DNI','75770192','PAIS-0001','QUISPE MAMANI','MARTHA LUCIA','2004-08-14','F','987920531','martha.quispe@edu.pe','Av. Floral 808','ACTIVO','2025-03-01 05:00:00'),('PER-0309','74870192','DNI','74870192','PAIS-0001','BRAVO GARCIA','EDUARDO RAFAEL','2003-10-19','M','998011642','eduardo.bravo@edu.pe','Calle Lima 909','ACTIVO','2025-03-05 05:00:00'),('PER-0310','76970192','DNI','76970192','PAIS-0001','LOPEZ HUARACHI','DIANA FERNANDA','2005-12-07','F','909102753','diana.lopez@edu.pe','Jr. Tacna 110','ACTIVO','2025-03-02 05:00:00'),('PER-0311','74080192','DNI','74080192','PAIS-0001','MAMANI SANCHEZ','WILMER ALEXIS','2002-02-21','M','910293867','wilmer.mamani@edu.pe','Av. Moquegua 211','ACTIVO','2025-03-01 05:00:00'),('PER-0312','76180192','DNI','76180192','PAIS-0001','APAZA TORRES','LUCERO JANETH','2006-07-09','F','921384976','lucero.apaza@edu.pe','Jr. Huancané 312','ACTIVO','2025-03-03 05:00:00'),('PER-0313','73280192','DNI','73280192','PAIS-0001','VARGAS BRAVO','JORGE ALBERTO','2001-03-28','M','932475087','jorge.vargas@edu.pe','Urb. Laykakota 413','ACTIVO','2025-03-04 05:00:00'),('PER-0314','75380192','DNI','75380192','PAIS-0001','GARCIA LOPEZ','PATRICIA ROSA','2004-05-15','F','943466198','patricia.garcia@edu.pe','Av. Arequipa 514','ACTIVO','2025-03-02 05:00:00'),('PER-0315','74480192','DNI','74480192','PAIS-0001','HUARACHI MAMANI','RAUL EDUARDO','2003-07-22','M','954557309','raul.huarachi@edu.pe','Calle Melgar 615','ACTIVO','2025-03-01 05:00:00'),('PER-0316','76580192','DNI','76580192','PAIS-0001','SANCHEZ QUISPE','VERONICA LUCIA','2005-09-11','F','965648410','veronica.sanchez2@edu.pe','Jr. Puno 716','ACTIVO','2025-03-03 05:00:00'),('PER-0317','73680192','DNI','73680192','PAIS-0001','TORRES APAZA','FERNANDO JOSE','2000-11-30','M','976739421','fernando.torres@edu.pe','Av. Simón Bolívar 817','ACTIVO','2025-03-02 05:00:00'),('PER-0318','75780192','DNI','75780192','PAIS-0001','BRAVO MACHACA','GLORIA ELENA','2004-01-18','F','987820532','gloria.bravo@edu.pe','Jr. Cajamarca 918','ACTIVO','2025-03-01 05:00:00'),('PER-0319','74880192','DNI','74880192','PAIS-0001','LOPEZ GARCIA','MIGUEL ANGEL','2002-06-04','M','998911643','miguel.lopez@edu.pe','Calle Ilo 019','ACTIVO','2025-03-04 05:00:00'),('PER-0320','76980192','DNI','76980192','PAIS-0001','MAMANI HUARACHI','SANDRA LUCRECIA','2005-04-25','F','909002754','sandra.mamani@edu.pe','Av. Titicaca 120','ACTIVO','2025-03-02 05:00:00'),('PER-0321','74090192','DNI','74090192','PAIS-0001','QUISPE SANCHEZ','CARLOS DANIEL','2001-08-12','M','910293868','carlos.quispe@edu.pe','Jr. Lampa 221','ACTIVO','2025-03-01 05:00:00'),('PER-0322','76190192','DNI','76190192','PAIS-0001','APAZA VARGAS','LUCIA BELEN','2006-10-19','F','921384977','lucia.apaza3@edu.pe','Av. Manco Cápac 322','ACTIVO','2025-03-03 05:00:00'),('PER-0323','73290192','DNI','73290192','PAIS-0001','TORRES BRAVO','EDGAR ALEJANDRO','2003-12-06','M','932475088','edgar.torres@edu.pe','Calle Huancané 423','ACTIVO','2025-03-04 05:00:00'),('PER-0324','75390192','DNI','75390192','PAIS-0001','GARCIA LOPEZ','MARTINA ROSA','2004-02-14','F','943466199','martina.garcia@edu.pe','Jr. Puno 524','ACTIVO','2025-03-02 05:00:00'),('PER-0325','74490192','DNI','74490192','PAIS-0001','HUARACHI MAMANI','JULIO CESAR','2000-04-21','M','954557310','julio.huarachi@edu.pe','Av. Floral 625','ACTIVO','2025-03-01 05:00:00'),('PER-0326','76590192','DNI','76590192','PAIS-0001','SANCHEZ QUISPE','DIANA LUCERO','2005-08-02','F','965648411','diana.sanchez@edu.pe','Calle Lima 726','ACTIVO','2025-03-03 05:00:00'),('PER-0327','73690192','DNI','73690192','PAIS-0001','BRAVO TORRES','LUIS FERNANDO','2002-10-09','M','976739422','luis.bravo@edu.pe','Jr. Tacna 827','ACTIVO','2025-03-02 05:00:00'),('PER-0328','75790192','DNI','75790192','PAIS-0001','LOPEZ GARCIA','KAREN PATRICIA','2004-12-27','F','987820533','karen.lopez@edu.pe','Av. Moquegua 928','ACTIVO','2025-03-01 05:00:00'),('PER-0329','74890192','DNI','74890192','PAIS-0001','MAMANI HUARACHI','RAFAEL JOSE','2001-06-15','M','998911644','rafael.mamani@edu.pe','Urb. Laykakota 029','ACTIVO','2025-03-04 05:00:00'),('PER-0330','76990192','DNI','76990192','PAIS-0001','QUISPE APAZA','VERONICA ESTHER','2006-01-08','F','909002755','veronica.quispe@edu.pe','Av. Arequipa 130','ACTIVO','2025-03-02 05:00:00'),('PER-0331','74001192','DNI','74001192','PAIS-0001','VARGAS BRAVO','ALEJANDRO MANUEL','2003-03-19','M','910293869','alejandro.vargas@edu.pe','Calle Melgar 231','ACTIVO','2025-03-01 05:00:00'),('PER-0332','76101192','DNI','76101192','PAIS-0001','SANCHEZ TORRES','LUCERO FERNANDA','2005-05-26','F','921384978','lucero.sanchez@edu.pe','Jr. Puno 332','ACTIVO','2025-03-03 05:00:00'),('PER-0333','73201192','DNI','73201192','PAIS-0001','GARCIA MAMANI','EDUARDO RAFAEL','2000-09-04','M','932475089','eduardo.garcia2@edu.pe','Av. Simón Bolívar 433','ACTIVO','2025-03-04 05:00:00'),('PER-0334','75301192','DNI','75301192','PAIS-0001','HUARACHI LOPEZ','MARTHA JANETH','2004-07-12','F','943466200','martha.huarachi@edu.pe','Jr. Cajamarca 534','ACTIVO','2025-03-02 05:00:00'),('PER-0335','74401192','DNI','74401192','PAIS-0001','APAZA BRAVO','WILMER JOSE','2002-11-20','M','954557311','wilmer.apaza@edu.pe','Calle Ilo 635','ACTIVO','2025-03-01 05:00:00'),('PER-0336','76501192','DNI','76501192','PAIS-0001','TORRES SANCHEZ','SILVIA LUCIA','2005-01-07','F','965648412','silvia.torres@edu.pe','Av. Titicaca 736','ACTIVO','2025-03-03 05:00:00'),('PER-0337','73601192','DNI','73601192','PAIS-0001','BRAVO GARCIA','JORGE LUIS','2001-05-16','M','976739423','jorge.bravo@edu.pe','Jr. Lampa 837','ACTIVO','2025-03-02 05:00:00'),('PER-0338','75701192','DNI','75701192','PAIS-0001','LOPEZ HUARACHI','PATRICIA ROSA','2006-04-23','F','987820534','patricia.lopez@edu.pe','Av. Manco Cápac 938','ACTIVO','2025-03-01 05:00:00'),('PER-0339','74801192','DNI','74801192','PAIS-0001','MAMANI QUISPE','CARLOS ALBERTO','2003-08-30','M','998911645','carlos.mamani@edu.pe','Calle Huancané 039','ACTIVO','2025-03-04 05:00:00'),('PER-0340','76901192','DNI','76901192','PAIS-0001','SANCHEZ APAZA','DIANA ELENA','2004-10-17','F','909002756','diana.sanchez2@edu.pe','Jr. Puno 140','ACTIVO','2025-03-02 05:00:00'),('PER-0341','74011192','DNI','74011192','PAIS-0001','VARGAS TORRES','MIGUEL ANGEL','2000-12-05','M','910293870','miguel.vargas@edu.pe','Av. Floral 241','ACTIVO','2025-03-01 05:00:00'),('PER-0342','76111192','DNI','76111192','PAIS-0001','GARCIA BRAVO','LUCIA MARIBEL','2005-02-24','F','921384979','lucia.garcia@edu.pe','Calle Lima 342','ACTIVO','2025-03-03 05:00:00'),('PER-0343','73211192','DNI','73211192','PAIS-0001','HUARACHI MAMANI','RAUL EDUARDO','2002-04-11','M','932475090','raul.huarachi2@edu.pe','Jr. Tacna 443','ACTIVO','2025-03-04 05:00:00'),('PER-0344','75311192','DNI','75311192','PAIS-0001','APAZA LOPEZ','KAREN LUCRECIA','2004-06-19','F','943466201','karen.apaza@edu.pe','Av. Moquegua 544','ACTIVO','2025-03-02 05:00:00'),('PER-0345','74411192','DNI','74411192','PAIS-0001','TORRES SANCHEZ','ALEJANDRO JOSE','2001-02-09','M','954557312','alejandro.torres@edu.pe','Urb. Laykakota 645','ACTIVO','2025-03-01 05:00:00'),('PER-0346','76511192','DNI','76511192','PAIS-0001','BRAVO GARCIA','VERONICA PATRICIA','2005-09-26','F','965648413','veronica.bravo@edu.pe','Av. Arequipa 746','ACTIVO','2025-03-03 05:00:00'),('PER-0347','73611192','DNI','73611192','PAIS-0001','LOPEZ HUARACHI','FERNANDO ALBERTO','2003-11-13','M','976739424','fernando.lopez2@edu.pe','Calle Melgar 847','ACTIVO','2025-03-02 05:00:00'),('PER-0348','75711192','DNI','75711192','PAIS-0001','MAMANI QUISPE','GLORIA LUCIA','2004-01-30','F','987820535','gloria.mamani@edu.pe','Jr. Puno 948','ACTIVO','2025-03-01 05:00:00'),('PER-0349','74811192','DNI','74811192','PAIS-0001','SANCHEZ APAZA','EDGAR RAFAEL','2000-08-07','M','998911646','edgar.sanchez2@edu.pe','Av. Simón Bolívar 049','ACTIVO','2025-03-04 05:00:00'),('PER-0350','76911192','DNI','76911192','PAIS-0001','VARGAS TORRES','SANDRA ELENA','2006-03-15','F','909002757','sandra.vargas3@edu.pe','Jr. Cajamarca 150','ACTIVO','2025-03-02 05:00:00'),('PER-0351','74021192','DNI','74021192','PAIS-0001','GARCIA BRAVO','LUIS MANUEL','2002-07-24','M','910293871','luis.garcia@edu.pe','Calle Ilo 251','ACTIVO','2025-03-01 05:00:00'),('PER-0352','76121192','DNI','76121192','PAIS-0001','HUARACHI MAMANI','MARTINA FERNANDA','2004-09-02','F','921384980','martina.huarachi@edu.pe','Av. Titicaca 352','ACTIVO','2025-03-03 05:00:00'),('PER-0353','73221192','DNI','73221192','PAIS-0001','APAZA LOPEZ','JULIO CESAR','2001-11-10','M','932475091','julio.apaza2@edu.pe','Jr. Lampa 453','ACTIVO','2025-03-04 05:00:00'),('PER-0354','75321192','DNI','75321192','PAIS-0001','TORRES SANCHEZ','DIANA LUCERO','2005-12-18','F','943466202','diana.torres@edu.pe','Av. Manco Cápac 554','ACTIVO','2025-03-02 05:00:00'),('PER-0355','74421192','DNI','74421192','PAIS-0001','BRAVO GARCIA','RAFAEL EDUARDO','2003-02-05','M','954557313','rafael.bravo@edu.pe','Calle Huancané 655','ACTIVO','2025-03-01 05:00:00'),('PER-0356','76521192','DNI','76521192','PAIS-0001','LOPEZ HUARACHI','LUCERO JANETH','2006-05-22','F','965648414','lucero.lopez@edu.pe','Jr. Puno 756','ACTIVO','2025-03-03 05:00:00'),('PER-0357','73621192','DNI','73621192','PAIS-0001','MAMANI QUISPE','ALEJANDRO MANUEL','2000-10-14','M','976739425','alejandro.mamani@edu.pe','Av. Floral 857','ACTIVO','2025-03-02 05:00:00'),('PER-0358','75721192','DNI','75721192','PAIS-0001','SANCHEZ APAZA','KAREN ROSA','2004-11-29','F','987820536','karen.sanchez3@edu.pe','Calle Lima 958','ACTIVO','2025-03-01 05:00:00'),('PER-0359','74821192','DNI','74821192','PAIS-0001','VARGAS TORRES','WILMER JOSE','2002-01-07','M','998911647','wilmer.vargas@edu.pe','Jr. Tacna 059','ACTIVO','2025-03-04 05:00:00'),('PER-0360','76921192','DNI','76921192','PAIS-0001','GARCIA BRAVO','PATRICIA LUCIA','2005-03-15','F','909002758','patricia.garcia2@edu.pe','Av. Moquegua 160','ACTIVO','2025-03-02 05:00:00'),('PER-0361','74031192','DNI','74031192','PAIS-0001','HUARACHI MAMANI','JORGE RAFAEL','2001-07-23','M','910293872','jorge.huarachi@edu.pe','Urb. Laykakota 261','ACTIVO','2025-03-01 05:00:00'),('PER-0362','76131192','DNI','76131192','PAIS-0001','APAZA LOPEZ','VERONICA ESTHER','2006-08-30','F','921384981','veronica.apaza@edu.pe','Av. Arequipa 362','ACTIVO','2025-03-03 05:00:00'),('PER-0363','73231192','DNI','73231192','PAIS-0001','TORRES SANCHEZ','LUIS FABIÁN','2003-10-08','M','932475092','luis.torres@edu.pe','Calle Melgar 463','ACTIVO','2025-03-04 05:00:00'),('PER-0364','75331192','DNI','75331192','PAIS-0001','BRAVO GARCIA','MARTHA BELEN','2004-12-16','F','943466203','martha.bravo@edu.pe','Jr. Puno 564','ACTIVO','2025-03-02 05:00:00'),('PER-0365','74431192','DNI','74431192','PAIS-0001','LOPEZ HUARACHI','EDGAR ALEJANDRO','2000-02-20','M','954557314','edgar.lopez@edu.pe','Av. Simón Bolívar 665','ACTIVO','2025-03-01 05:00:00'),('PER-0366','76531192','DNI','76531192','PAIS-0001','MAMANI QUISPE','SILVIA PATRICIA','2005-06-06','F','965648415','silvia.mamani@edu.pe','Jr. Cajamarca 766','ACTIVO','2025-03-03 05:00:00'),('PER-0367','73631192','DNI','73631192','PAIS-0001','SANCHEZ APAZA','MIGUEL ANGEL','2002-08-24','M','976739426','miguel.sanchez@edu.pe','Calle Ilo 867','ACTIVO','2025-03-02 05:00:00'),('PER-0368','75731192','DNI','75731192','PAIS-0001','VARGAS TORRES','LUCIA MARIBEL','2004-02-11','F','987820537','lucia.vargas@edu.pe','Av. Titicaca 968','ACTIVO','2025-03-01 05:00:00'),('PER-0369','74831192','DNI','74831192','PAIS-0001','GARCIA BRAVO','RAUL EDUARDO','2001-04-19','M','998911648','raul.garcia@edu.pe','Jr. Lampa 069','ACTIVO','2025-03-04 05:00:00'),('PER-0370','76931192','DNI','76931192','PAIS-0001','HUARACHI MAMANI','KAREN LUCRECIA','2005-07-27','F','909002759','karen.huarachi2@edu.pe','Av. Manco Cápac 170','ACTIVO','2025-03-02 05:00:00'),('PER-0371','74041192','DNI','74041192','PAIS-0001','APAZA LOPEZ','FERNANDO JOSE','2000-06-05','M','910293873','fernando.apaza@edu.pe','Calle Huancané 271','ACTIVO','2025-03-01 05:00:00'),('PER-0372','76141192','DNI','76141192','PAIS-0001','TORRES SANCHEZ','DIANA FERNANDA','2004-01-13','F','921384982','diana.torres2@edu.pe','Jr. Puno 372','ACTIVO','2025-03-03 05:00:00'),('PER-0373','73241192','DNI','73241192','PAIS-0001','BRAVO GARCIA','ALEJANDRO MANUEL','2002-03-21','M','932475093','alejandro.bravo@edu.pe','Av. Floral 473','ACTIVO','2025-03-04 05:00:00'),('PER-0374','75341192','DNI','75341192','PAIS-0001','LOPEZ HUARACHI','LUCERO ROSA','2005-10-08','F','943466204','lucero.lopez2@edu.pe','Calle Lima 574','ACTIVO','2025-03-02 05:00:00'),('PER-0375','74441192','DNI','74441192','PAIS-0001','MAMANI QUISPE','EDUARDO RAFAEL','2003-12-25','M','954557315','eduardo.mamani@edu.pe','Jr. Tacna 675','ACTIVO','2025-03-01 05:00:00'),('PER-0376','76541192','DNI','76541192','PAIS-0001','SANCHEZ APAZA','PATRICIA JANETH','2004-04-02','F','965648416','patricia.sanchez@edu.pe','Av. Moquegua 776','ACTIVO','2025-03-03 05:00:00'),('PER-0377','73641192','DNI','73641192','PAIS-0001','VARGAS TORRES','JORGE LUIS','2001-08-10','M','976739427','jorge.vargas2@edu.pe','Urb. Laykakota 877','ACTIVO','2025-03-02 05:00:00'),('PER-0378','75741192','DNI','75741192','PAIS-0001','GARCIA BRAVO','GLORIA ELENA','2005-11-17','F','987820538','gloria.garcia@edu.pe','Av. Arequipa 978','ACTIVO','2025-03-01 05:00:00'),('PER-0379','74841192','DNI','74841192','PAIS-0001','HUARACHI MAMANI','WILMER ALEXIS','2002-05-05','M','998911649','wilmer.huarachi@edu.pe','Calle Melgar 079','ACTIVO','2025-03-04 05:00:00'),('PER-0380','76941192','DNI','76941192','PAIS-0001','APAZA LOPEZ','VERONICA LUCIA','2006-01-23','F','909002760','veronica.apaza2@edu.pe','Jr. Puno 180','ACTIVO','2025-03-02 05:00:00'),('PER-0381','74051192','DNI','74051192','PAIS-0001','TORRES SANCHEZ','CARLOS DANIEL','2000-09-28','M','910293874','carlos.torres@edu.pe','Av. Simón Bolívar 281','ACTIVO','2025-03-01 05:00:00'),('PER-0382','76151192','DNI','76151192','PAIS-0001','BRAVO GARCIA','MARTINA LUCRECIA','2004-07-05','F','921384983','martina.bravo@edu.pe','Jr. Cajamarca 382','ACTIVO','2025-03-03 05:00:00'),('PER-0383','73251192','DNI','73251192','PAIS-0001','LOPEZ HUARACHI','RAFAEL JOSE','2002-11-12','M','932475094','rafael.lopez@edu.pe','Calle Ilo 483','ACTIVO','2025-03-04 05:00:00'),('PER-0384','75351192','DNI','75351192','PAIS-0001','MAMANI QUISPE','SANDRA PATRICIA','2005-02-19','F','943466205','sandra.mamani2@edu.pe','Av. Titicaca 584','ACTIVO','2025-03-02 05:00:00'),('PER-0385','74451192','DNI','74451192','PAIS-0001','SANCHEZ APAZA','LUIS ALEJANDRO','2001-01-06','M','954557316','luis.sanchez@edu.pe','Jr. Lampa 685','ACTIVO','2025-03-01 05:00:00'),('PER-0386','76551192','DNI','76551192','PAIS-0001','VARGAS TORRES','DIANA LUCERO','2006-06-25','F','965648417','diana.vargas2@edu.pe','Av. Manco Cápac 786','ACTIVO','2025-03-03 05:00:00'),('PER-0387','73651192','DNI','73651192','PAIS-0001','GARCIA BRAVO','EDGAR RAFAEL','2003-05-13','M','976739428','edgar.garcia3@edu.pe','Calle Huancané 887','ACTIVO','2025-03-02 05:00:00'),('PER-0388','75751192','DNI','75751192','PAIS-0001','HUARACHI MAMANI','KAREN ESTHER','2004-08-20','F','987820539','karen.huarachi3@edu.pe','Jr. Puno 988','ACTIVO','2025-03-01 05:00:00'),('PER-0389','74851192','DNI','74851192','PAIS-0001','APAZA LOPEZ','MIGUEL ANGEL','2000-10-27','M','998911650','miguel.apaza@edu.pe','Av. Floral 089','ACTIVO','2025-03-04 05:00:00'),('PER-0390','76951192','DNI','76951192','PAIS-0001','TORRES SANCHEZ','LUCIA BELEN','2005-12-04','F','909002761','lucia.torres@edu.pe','Calle Lima 190','ACTIVO','2025-03-02 05:00:00'),('PER-0391','74061192','DNI','74061192','PAIS-0001','BRAVO GARCIA','WILFREDO JOSE','2002-02-11','M','910293875','wilfredo.bravo@edu.pe','Jr. Tacna 291','ACTIVO','2025-03-01 05:00:00'),('PER-0392','76161192','DNI','76161192','PAIS-0001','LOPEZ HUARACHI','PATRICIA ROSA','2006-04-18','F','921384984','patricia.lopez2@edu.pe','Av. Moquegua 392','ACTIVO','2025-03-03 05:00:00'),('PER-0393','73261192','DNI','73261192','PAIS-0001','MAMANI QUISPE','ALEJANDRO MANUEL','2003-06-25','M','932475095','alejandro.mamani2@edu.pe','Urb. Laykakota 493','ACTIVO','2025-03-04 05:00:00'),('PER-0394','75361192','DNI','75361192','PAIS-0001','SANCHEZ APAZA','VERONICA ESTHER','2004-10-02','F','943466206','veronica.sanchez3@edu.pe','Av. Arequipa 594','ACTIVO','2025-03-02 05:00:00'),('PER-0395','74461192','DNI','74461192','PAIS-0001','VARGAS TORRES','LUIS FERNANDO','2001-12-19','M','954557317','luis.vargas@edu.pe','Calle Melgar 695','ACTIVO','2025-03-01 05:00:00'),('PER-0396','76561192','DNI','76561192','PAIS-0001','GARCIA BRAVO','MARTHA LUCIA','2005-01-26','F','965648418','martha.garcia@edu.pe','Jr. Puno 796','ACTIVO','2025-03-03 05:00:00'),('PER-0397','73661192','DNI','73661192','PAIS-0001','HUARACHI MAMANI','FERNANDO ALBERTO','2002-04-03','M','976739429','fernando.huarachi@edu.pe','Av. Simón Bolívar 897','ACTIVO','2025-03-02 05:00:00'),('PER-0398','75761192','DNI','75761192','PAIS-0001','APAZA LOPEZ','DIANA FERNANDA','2006-09-20','F','987820540','diana.apaza@edu.pe','Jr. Cajamarca 998','ACTIVO','2025-03-01 05:00:00'),('PER-0399','74861192','DNI','74861192','PAIS-0001','TORRES SANCHEZ','RAUL EDUARDO','2003-11-07','M','998911651','raul.torres2@edu.pe','Calle Ilo 099','ACTIVO','2025-03-04 05:00:00'),('PER-0400','76961192','DNI','76961192','PAIS-0001','BRAVO GARCIA','SILVIA JANETH','2004-01-15','F','909002762','silvia.bravo@edu.pe','Av. Titicaca 100','ACTIVO','2025-03-02 05:00:00'),('PER-0401','74071192','DNI','74071192','PAIS-0001','LOPEZ HUARACHI','JORGE RAFAEL','2000-03-04','M','910293876','jorge.lopez2@edu.pe','Jr. Lampa 201','ACTIVO','2025-03-01 05:00:00'),('PER-0402','76171192','DNI','76171192','PAIS-0001','MAMANI QUISPE','LUCERO PATRICIA','2005-06-11','F','921384985','lucero.mamani2@edu.pe','Av. Manco Cápac 302','ACTIVO','2025-03-03 05:00:00'),('PER-0403','73271192','DNI','73271192','PAIS-0001','SANCHEZ APAZA','EDGAR ALEJANDRO','2002-08-29','M','932475096','edgar.sanchez3@edu.pe','Calle Huancané 403','ACTIVO','2025-03-04 05:00:00'),('PER-0404','75371192','DNI','75371192','PAIS-0001','VARGAS TORRES','KAREN LUCIA','2004-12-05','F','943466207','karen.vargas@edu.pe','Jr. Puno 504','ACTIVO','2025-03-02 05:00:00'),('PER-0405','74471192','DNI','74471192','PAIS-0001','GARCIA BRAVO','MIGUEL ANGEL','2001-02-23','M','954557318','miguel.garcia@edu.pe','Av. Floral 605','ACTIVO','2025-03-01 05:00:00'),('PER-0406','76571192','DNI','76571192','PAIS-0001','HUARACHI MAMANI','VERONICA ROSA','2005-08-12','F','965648419','veronica.huarachi@edu.pe','Calle Lima 706','ACTIVO','2025-03-03 05:00:00'),('PER-0407','73671192','DNI','73671192','PAIS-0001','APAZA LOPEZ','ALEJANDRO JOSE','2000-10-30','M','976739430','alejandro.apaza2@edu.pe','Jr. Tacna 807','ACTIVO','2025-03-02 05:00:00'),('PER-0408','75771192','DNI','75771192','PAIS-0001','TORRES SANCHEZ','LUCIA ELENA','2004-03-07','F','987820541','lucia.torres2@edu.pe','Av. Moquegua 908','ACTIVO','2025-03-01 05:00:00'),('PER-0409','74871192','DNI','74871192','PAIS-0001','BRAVO GARCIA','WILMER RAFAEL','2002-05-15','M','998911652','wilmer.bravo@edu.pe','Urb. Laykakota 009','ACTIVO','2025-03-04 05:00:00'),('PER-0410','76971192','DNI','76971192','PAIS-0001','LOPEZ HUARACHI','DIANA BELEN','2005-11-22','F','909002763','diana.lopez2@edu.pe','Av. Arequipa 110','ACTIVO','2025-03-02 05:00:00'),('PER-0411','74081192','DNI','74081192','PAIS-0001','MAMANI QUISPE','CARLOS MANUEL','2003-01-09','M','910293877','carlos.mamani2@edu.pe','Calle Melgar 211','ACTIVO','2025-03-01 05:00:00'),('PER-0412','76181192','DNI','76181192','PAIS-0001','SANCHEZ APAZA','PATRICIA LUCRECIA','2004-07-16','F','921384986','patricia.sanchez2@edu.pe','Jr. Puno 312','ACTIVO','2025-03-03 05:00:00'),('PER-0413','73281192','DNI','73281192','PAIS-0001','VARGAS TORRES','LUIS JOSE','2001-05-04','M','932475097','luis.vargas2@edu.pe','Av. Simón Bolívar 413','ACTIVO','2025-03-04 05:00:00'),('PER-0414','75381192','DNI','75381192','PAIS-0001','GARCIA BRAVO','MARTHA FERNANDA','2005-09-23','F','943466208','martha.garcia2@edu.pe','Jr. Cajamarca 514','ACTIVO','2025-03-02 05:00:00'),('PER-0415','74481192','DNI','74481192','PAIS-0001','HUARACHI MAMANI','EDGAR RAFAEL','2000-11-11','M','954557319','edgar.huarachi@edu.pe','Calle Ilo 615','ACTIVO','2025-03-01 05:00:00'),('PER-0416','76581192','DNI','76581192','PAIS-0001','APAZA LOPEZ','SILVIA ROSA','2004-02-28','F','965648420','silvia.apaza@edu.pe','Av. Titicaca 716','ACTIVO','2025-03-03 05:00:00'),('PER-0417','73681192','DNI','73681192','PAIS-0001','TORRES SANCHEZ','JULIO CESAR','2002-06-06','M','976739431','julio.torres@edu.pe','Jr. Lampa 817','ACTIVO','2025-03-02 05:00:00'),('PER-0418','75781192','DNI','75781192','PAIS-0001','BRAVO GARCIA','KAREN JANETH','2005-04-14','F','987820542','karen.bravo@edu.pe','Av. Manco Cápac 918','ACTIVO','2025-03-01 05:00:00'),('PER-0419','74881192','DNI','74881192','PAIS-0001','LOPEZ HUARACHI','RAFAEL EDUARDO','2001-08-22','M','998911653','rafael.lopez2@edu.pe','Calle Huancané 019','ACTIVO','2025-03-04 05:00:00'),('PER-0420','76981192','DNI','76981192','PAIS-0001','MAMANI QUISPE','LUCERO FERNANDA','2006-01-29','F','909002764','lucero.mamani3@edu.pe','Jr. Puno 120','ACTIVO','2025-03-02 05:00:00'),('PER-0421','74091192','DNI','74091192','PAIS-0001','SANCHEZ APAZA','WILMER ALEXIS','2003-03-17','M','910293878','wilmer.sanchez@edu.pe','Av. Floral 221','ACTIVO','2025-03-01 05:00:00'),('PER-0422','76191192','DNI','76191192','PAIS-0001','VARGAS TORRES','DIANA LUCIA','2004-05-24','F','921384987','diana.vargas3@edu.pe','Calle Lima 322','ACTIVO','2025-03-03 05:00:00'),('PER-0423','73291192','DNI','73291192','PAIS-0001','GARCIA BRAVO','ALEJANDRO MANUEL','2000-07-01','M','932475098','alejandro.garcia@edu.pe','Jr. Tacna 423','ACTIVO','2025-03-04 05:00:00'),('PER-0424','70981859','DNI','70981859','PAIS-0001','AQUINO SONCCO','HARD CLINTON','2002-07-14','M','910293866','hard.aquino@edu.pe','Jr. Puno 101','ACTIVO','2025-03-01 05:00:00'),('PER-0425','75912422','DNI','75912422','PAIS-0001','ARACAYO ARACAYO','YUDHIT TANIA','2005-11-03','F','921384975','yudhit.aracayo@edu.pe','Av. Titicaca 202','ACTIVO','2025-03-01 05:00:00'),('PER-0426','74942069','DNI','74942069','PAIS-0001','ARAUCO VALDEZ','JOSEPH ANDREE','2001-02-18','M','932475086','joseph.arauco@edu.pe','Calle Huancané 303','ACTIVO','2025-03-02 05:00:00'),('PER-0427','74407803','DNI','74407803','PAIS-0001','ARDILES QUISPE','DEYSY DIANA','2006-09-22','F','943566197','deysy.ardiles@edu.pe','Jr. Lampa 404','ACTIVO','2025-03-02 05:00:00'),('PER-0428','75503263','DNI','75503263','PAIS-0001','ARIZACA ALVAREZ','JHOEL ANTONY','2000-04-11','M','954657308','jhoel.arizaca@edu.pe','Av. Manco Cápac 505','ACTIVO','2025-03-03 05:00:00'),('PER-0429','77377688','DNI','77377688','PAIS-0001','AROHUATA YAPUCHURA','YUDITH GLADYS','2001-12-09','F','965748409','yudith.arohuata@edu.pe','Calle Ilo 606','ACTIVO','2025-03-03 05:00:00'),('PER-0430','70056768','DNI','70056768','PAIS-0001','ARPASI POMA','EMY','2004-08-30','F','976839420','emy.arpasi@edu.pe','Jr. Puno 707','ACTIVO','2025-03-04 05:00:00'),('PER-0431','61052741','DNI','61052741','PAIS-0001','ARQQUE CHAMPI','PERCY ANTHONY','2005-05-17','M','987920531','percy.arqque@edu.pe','Av. Floral 808','ACTIVO','2025-03-04 05:00:00'),('PER-0432','77070214','DNI','77070214','PAIS-0001','ARQUE HUAMAN','ANGIE GRISEL','2000-01-25','F','998011642','angie.arque@edu.pe','Calle Lima 909','ACTIVO','2025-03-01 05:00:00'),('PER-0433','72538160','DNI','72538160','PAIS-0001','BORDA COAQUIRA','JOSE HUMBERTO','2003-10-14','M','909102753','jose.borda@edu.pe','Jr. Tacna 110','ACTIVO','2025-03-01 05:00:00'),('PER-0434','77471374','DNI','77471374','PAIS-0001','BORDA APAZA','WILFREDO','2004-03-08','M','910293867','wilfredo.borda@edu.pe','Av. Moquegua 211','ACTIVO','2025-03-02 05:00:00'),('PER-0435','71350911','DNI','71350911','PAIS-0001','BUENO LLERENA','ROY JULIO JESUS','2002-11-19','M','921384976','roy.bueno@edu.pe','Jr. Huancané 312','ACTIVO','2025-03-02 05:00:00'),('PER-0436','70376874','DNI','70376874','PAIS-0001','BUSTINCIO CONDORI','HAROLD ANDRE','2006-02-14','M','932475087','harold.bustincio@edu.pe','Urb. Laykakota 413','ACTIVO','2025-03-03 05:00:00'),('PER-0437','74701345','DNI','74701345','PAIS-0001','BUSTINZA QUISPE','GARY ENZO','2003-06-30','M','943466198','gary.bustinza@edu.pe','Av. Arequipa 514','ACTIVO','2025-03-03 05:00:00'),('PER-0438','70206871','DNI','70206871','PAIS-0001','CABANA QUISPE','BLADIMIR','2000-09-05','M','954557309','bladimir.cabana@edu.pe','Calle Melgar 615','ACTIVO','2025-03-04 05:00:00'),('PER-0439','76223531','DNI','76223531','PAIS-0001','CACERES MAMANI','JUAN CARLOS','2001-08-12','M','965648410','juan.caceres@edu.pe','Jr. Puno 716','ACTIVO','2025-03-04 05:00:00'),('PER-0440','73252515','DNI','73252515','PAIS-0001','CALIZAYA HUMPIRI','WOLFRAN JHEFRELY','2005-04-21','M','976739421','wolfran.calizaya@edu.pe','Av. Simón Bolívar 817','ACTIVO','2025-03-01 05:00:00'),('PER-0441','73908200','DNI','73908200','PAIS-0001','CALIZAYA BALCONA','LIBERTAD NAYESKA','2004-12-03','F','987820532','libertad.calizaya@edu.pe','Jr. Cajamarca 918','ACTIVO','2025-03-01 05:00:00'),('PER-0442','75024431','DNI','75024431','PAIS-0001','CALLA QUISPE','HELEN MARI LUZ','2005-05-17','F','998911643','helen.calla@edu.pe','Calle Ilo 019','ACTIVO','2025-03-02 05:00:00'),('PER-0443','72857534','DNI','72857534','PAIS-0001','CALLAPANI TICONA','CARMEN EMILY','2000-12-03','F','909002754','carmen.callapani@edu.pe','Av. Titicaca 120','ACTIVO','2025-03-02 05:00:00'),('PER-0444','40726122','DNI','40726122','PAIS-0001','CALLASACA CALLASACA','RENE','2002-05-14','M','910293868','rene.callasaca@edu.pe','Jr. Lampa 221','ACTIVO','2025-03-03 05:00:00'),('PER-0445','74606704','DNI','74606704','PAIS-0001','CAMA CONDORI','LUDERD FERNANDO','2003-08-25','M','921384977','luderd.cama@edu.pe','Av. Manco Cápac 322','ACTIVO','2025-03-03 05:00:00'),('PER-0446','71348373','DNI','71348373','PAIS-0001','CAMPOS QUISPE','KEWIN NIKE','2006-01-14','M','932475088','kewin.campos@edu.pe','Calle Huancané 423','ACTIVO','2025-03-04 05:00:00'),('PER-0447','75750555','DNI','75750555','PAIS-0001','CARI ZAPANA','MARCO ANTONIO','2001-04-19','M','943466199','marco.cari@edu.pe','Jr. Puno 524','ACTIVO','2025-03-04 05:00:00'),('PER-0448','73246847','DNI','73246847','PAIS-0001','CARRASCO HUARACHI','JUAN KELVIN','2004-10-23','M','954557310','juan.carrasco@edu.pe','Av. Floral 625','ACTIVO','2025-03-01 05:00:00'),('PER-0449','73639647','DNI','73639647','PAIS-0001','ARIAS FLORES','ALEXANDER DANIEL','2002-07-07','M','965648411','alexander.arias@edu.pe','Calle Lima 726','ACTIVO','2025-03-01 05:00:00'),('PER-0450','71479804','DNI','71479804','PAIS-0001','ARIAS CHIPANA','CLINTON ARMANDO','2005-11-30','M','976739422','clinton.arias@edu.pe','Jr. Tacna 827','ACTIVO','2025-03-02 05:00:00'),('PER-0451','70051622','DNI','70051622','PAIS-0001','ARISACA TORRES','MARK GREGORY','2000-02-22','M','987820533','mark.arisaca@edu.pe','Av. Moquegua 928','ACTIVO','2025-03-02 05:00:00'),('PER-0452','75865979','DNI','75865979','PAIS-0001','ARIZACA MACHACA','ERICK ABEL','2003-04-05','M','998911644','erick.arizaca@edu.pe','Urb. Laykakota 029','ACTIVO','2025-03-03 05:00:00'),('PER-0453','71313648','DNI','71313648','PAIS-0001','ARQUE MAMANI','CARLOS MIDWAR','2006-08-12','M','909002755','carlos.arque@edu.pe','Av. Arequipa 130','ACTIVO','2025-03-03 05:00:00'),('PER-0454','72544418','DNI','72544418','PAIS-0001','AVENDAÑO MORALES','ADERLY JOSOE','2001-10-21','M','910293869','aderly.avendano@edu.pe','Calle Melgar 231','ACTIVO','2025-03-04 05:00:00'),('PER-0455','72399531','DNI','72399531','PAIS-0001','AVILA AGRAMONTE','EDGAR','2004-01-14','M','921384978','edgar.avila@edu.pe','Jr. Puno 332','ACTIVO','2025-03-04 05:00:00'),('PER-0456','70811204','DNI','70811204','PAIS-0001','BALZA ROJAS','EDUARDO AUGUSTO','2002-03-18','M','932475089','eduardo.balza@edu.pe','Av. Simón Bolívar 433','ACTIVO','2025-03-01 05:00:00'),('PER-0457','70693762','DNI','70693762','PAIS-0001','RAMOS SOSA','MARIA JOSÉ','2005-07-22','F','943466200','maria.ramos@edu.pe','Jr. Cajamarca 534','ACTIVO','2025-03-01 05:00:00'),('PER-0458','76217044','DNI','76217044','PAIS-0001','RAMOS QUISPE','LUIS ROYER','2000-11-09','M','954557311','luis.ramos@edu.pe','Calle Ilo 635','ACTIVO','2025-03-02 05:00:00'),('PER-0459','60618517','DNI','60618517','PAIS-0001','RAMOS CONDORI','CANDY SOLEY','2003-05-16','F','965648412','candy.ramos@edu.pe','Av. Titicaca 736','ACTIVO','2025-03-02 05:00:00'),('PER-0460','73250893','DNI','73250893','PAIS-0001','RAMOS CHOQUE','JOAQUIN MATHIAS','2006-10-03','M','976739423','joaquin.ramos@edu.pe','Jr. Lampa 837','ACTIVO','2025-03-03 05:00:00'),('PER-0461','76799227','DNI','76799227','PAIS-0001','RAMOS BALCON','COSIMA DE LA FLOR','2001-12-17','F','987820534','cosima.ramos@edu.pe','Av. Manco Cápac 938','ACTIVO','2025-03-03 05:00:00'),('PER-0462','76186573','DNI','76186573','PAIS-0001','RAMOS ARCE','DIEGO SAUL','2004-02-25','M','998911645','diego.ramos@edu.pe','Calle Huancané 039','ACTIVO','2025-03-04 05:00:00'),('PER-0463','76933020','DNI','76933020','PAIS-0001','RAYO HUAMAN','JEAN PIERRE','2002-05-11','M','909002756','jean.rayo@edu.pe','Jr. Puno 140','ACTIVO','2025-03-04 05:00:00'),('PER-0464','72749415','DNI','72749415','PAIS-0001','ROCA QUISPE','ANDREA CAROLINA','2005-09-08','F','910293870','andrea.roca@edu.pe','Av. Floral 241','ACTIVO','2025-03-01 05:00:00'),('PER-0465','75434661','DNI','75434661','PAIS-0001','RODRIGUEZ ORTEGA','PAOLA ISMENA','2000-07-19','F','921384979','paola.rodriguez@edu.pe','Calle Lima 342','ACTIVO','2025-03-01 05:00:00'),('PER-0466','73640603','DNI','73640603','PAIS-0001','RODRIGUEZ FLORES','MELISSA GIULIANA','2003-11-24','F','932475090','melissa.rodriguez@edu.pe','Jr. Tacna 443','ACTIVO','2025-03-02 05:00:00'),('PER-0467','75285551','DNI','75285551','PAIS-0001','ROMERO ROSA','ELIZABETH PAMELA','2001-01-30','F','943466201','elizabeth.romero@edu.pe','Av. Moquegua 544','ACTIVO','2025-03-02 05:00:00'),('PER-0468','77131081','DNI','77131081','PAIS-0001','ROQUE VILCA','NOEMI','2006-04-11','F','954557312','noemi.roque@edu.pe','Urb. Laykakota 645','ACTIVO','2025-03-03 05:00:00'),('PER-0469','75165956','DNI','75165956','PAIS-0001','ROQUE SALAZAR','ESTEFANY DIANA','2004-06-22','F','965648413','estefany.roque@edu.pe','Av. Arequipa 746','ACTIVO','2025-03-03 05:00:00'),('PER-0470','72735153','DNI','72735153','PAIS-0001','RUELAS QUISPE','JHON PERCY','2002-08-15','M','976739424','jhon.ruelas@edu.pe','Calle Melgar 847','ACTIVO','2025-03-04 05:00:00'),('PER-0471','70146140','DNI','70146140','PAIS-0001','SAHUA TACORA','CRISTIAN BENITO','2005-10-03','M','987820535','cristian.sahua@edu.pe','Jr. Puno 948','ACTIVO','2025-03-04 05:00:00'),('PER-0472','70864454','DNI','70864454','PAIS-0001','SALAZAR LLUTARI','MABEL ELIZABETH','2001-02-07','F','998911646','mabel.salazar@edu.pe','Av. Simón Bolívar 049','ACTIVO','2025-03-01 05:00:00'),('PER-0473','77423144','DNI','77423144','PAIS-0001','SALINAS CAHUANA','DILMA GRISELDA','2004-01-19','F','909002757','dilma.salinass@edu.pe','Jr. Cajamarca 150','ACTIVO','2025-03-01 05:00:00'),('PER-0474','73269339','DNI','73269339','PAIS-0001','CONDORI CONSTANCIO','DALIA DIANA','2002-07-14','F','943466209','dalia.condori@edu.pe','Jr. Puno 111','ACTIVO','2025-03-01 05:00:00'),('PER-0475','71024937','DNI','71024937','PAIS-0001','CONDORI CARCASI','GISSELA LAURA','2001-03-22','F','954557320','gisella.condori@edu.pe','Av. Titicaca 112','ACTIVO','2025-03-01 05:00:00'),('PER-0476','73254611','DNI','73254611','PAIS-0001','CONDORI CALJARO','KAREN FLORA','2004-11-05','F','965648421','karen.condori@edu.pe','Calle Huancané 113','ACTIVO','2025-03-02 05:00:00'),('PER-0477','75174893','DNI','75174893','PAIS-0001','COPAJA PILCO','RUT KARINA','2003-08-19','F','976739432','rut.copaja@edu.pe','Jr. Lampa 114','ACTIVO','2025-03-02 05:00:00'),('PER-0478','71624875','DNI','71624875','PAIS-0001','CORNEJO RAMOS','MIYEN LUCERO','2005-02-14','F','987820543','miyen.cornejo@edu.pe','Av. Manco Cápac 115','ACTIVO','2025-03-03 05:00:00'),('PER-0479','73517673','DNI','73517673','PAIS-0001','CORONADO SARMIENTO','YOSETH FIORELA','2000-09-30','F','998911654','yoseth.coronado@edu.pe','Calle Ilo 116','ACTIVO','2025-03-03 05:00:00'),('PER-0480','74214724','DNI','74214724','PAIS-0001','CORREA SALAZAR','THAIRA CIPRI','2006-04-11','F','909002765','thaira.correa@edu.pe','Jr. Tacna 117','ACTIVO','2025-03-04 05:00:00'),('PER-0481','73640804','DNI','73640804','PAIS-0001','COTRADO MAQUERA','VANESA MEDALID','2002-12-03','F','910293879','vanesa.cotrado@edu.pe','Av. Moquegua 118','ACTIVO','2025-03-04 05:00:00'),('PER-0482','71348554','DNI','71348554','PAIS-0001','PINTO LIMACHE','SOFIA OLGA','2001-05-17','F','921384988','sofia.pinto@edu.pe','Urb. Laykakota 119','ACTIVO','2025-03-01 05:00:00'),('PER-0483','73424135','DNI','73424135','PAIS-0001','PINTO FLORES','YOLANDA YAMILET','2004-10-22','F','932475103','yolanda.pinto@edu.pe','Av. Arequipa 120','ACTIVO','2025-03-01 05:00:00'),('PER-0484','75585330','DNI','75585330','PAIS-0001','PINTO CHURA','LUZ VANESA','2003-01-15','F','943466214','luz.pinto@edu.pe','Calle Melgar 121','ACTIVO','2025-03-02 05:00:00'),('PER-0485','70829819','DNI','70829819','PAIS-0001','POMA Q UISPE','ROXANA DANAE','2005-07-08','F','954557321','roxana.poma@edu.pe','Jr. Puno 122','ACTIVO','2025-03-02 05:00:00'),('PER-0486','74172425','DNI','74172425','PAIS-0001','PONCE PAYE','AYME LICELY','2000-11-29','F','965648422','ayme.ponce@edu.pe','Av. Floral 123','ACTIVO','2025-03-03 05:00:00'),('PER-0487','73041597','DNI','73041597','PAIS-0001','PORCELA COPA','EMILY MAYUMI','2006-02-20','F','976739433','emily.porcela@edu.pe','Calle Lima 124','ACTIVO','2025-03-03 05:00:00'),('PER-0488','73760172','DNI','73760172','PAIS-0001','PUMA MAMANI','TANIA YESSINIA','2004-04-13','F','987820544','tania.puma@edu.pe','Jr. Tacna 125','ACTIVO','2025-03-04 05:00:00'),('PER-0489','71868463','DNI','71868463','PAIS-0001','PUMA CCARI','REYNA ELENA','2002-06-18','F','998911655','reyna.puma@edu.pe','Av. Moquegua 126','ACTIVO','2025-03-04 05:00:00'),('PER-0490','73250301','DNI','73250301','PAIS-0001','PURACA LASTEROS','ANA SHERLYN','2001-08-25','F','909002766','ana.puraca@edu.pe','Urb. Laykakota 127','ACTIVO','2025-03-01 05:00:00'),('PER-0491','73315252','DNI','73315252','PAIS-0001','CAHUI ILASACA','ALEXANDER','2003-10-05','M','910293880','alexander.cahui@edu.pe','Av. Arequipa 128','ACTIVO','2025-03-01 05:00:00'),('PER-0492','76858523','DNI','76858523','PAIS-0001','CALISAYA MARCA','MIRIAN MAGNOLIA','2000-12-19','F','921384989','mirian.calisaya@edu.pe','Calle Melgar 129','ACTIVO','2025-03-02 05:00:00'),('PER-0493','71550570','DNI','71550570','PAIS-0001','CALLA Q UISPE','GABRIELA','2006-05-24','F','932475104','gabriela.calla@edu.pe','Jr. Puno 130','ACTIVO','2025-03-02 05:00:00'),('PER-0494','73646162','DNI','73646162','PAIS-0001','CALLACONDO JIMENEZ','VERONICA','2004-07-31','F','943466215','veronica.callacondo@edu.pe','Av. Titicaca 131','ACTIVO','2025-03-03 05:00:00'),('PER-0495','75190540','DNI','75190540','PAIS-0001','CALLISAYA TONCONI','LESLY VANESSA','2002-01-08','F','954557322','lesly.callisaya@edu.pe','Jr. Lampa 133','ACTIVO','2025-03-03 05:00:00'),('PER-0496','73449561','DNI','73449561','PAIS-0001','CATACORA CCALLO','BRAHAN','2001-03-15','M','965648423','brahan.catacora@edu.pe','Av. Manco Cápac 134','ACTIVO','2025-03-04 05:00:00'),('PER-0497','75349170','DNI','75349170','PAIS-0001','CCALLO ARQQUE','MARYORI PRIANA','2005-09-22','F','976739434','maryori.ccallo@edu.pe','Calle Ilo 135','ACTIVO','2025-03-04 05:00:00'),('PER-0498','47013590','DNI','47013590','PAIS-0001','MAMANI ÑAUPA','DENIS WILSON','2003-11-29','M','987820545','denis.mamani@edu.pe','Jr. Tacna 136','ACTIVO','2025-03-01 05:00:00'),('PER-0499','70353209','DNI','70353209','PAIS-0001','MAMANI MULLISACA','JHON ANDREE','2000-01-30','M','998911656','jhon.mamani@edu.pe','Av. Moquegua 137','ACTIVO','2025-03-01 05:00:00'),('PER-0500','71946723','DNI','71946723','PAIS-0001','MAMANI MIRANDA','JHON EDWIN','2004-04-05','M','909002767','jhon.mamani2@edu.pe','Urb. Laykakota 138','ACTIVO','2025-03-02 05:00:00'),('PER-0501','74771771','DNI','74771771','PAIS-0001','MAMANI MIRANDA','KHATHERINE FERNANDA','2002-06-12','F','910293881','khatherine.mamani@edu.pe','Av. Arequipa 139','ACTIVO','2025-03-02 05:00:00'),('PER-0502','75498068','DNI','75498068','PAIS-0001','MAMANI MANZANO','FRANCISCA','2001-08-19','F','921384990','francisca.mamani@edu.pe','Calle Melgar 140','ACTIVO','2025-03-03 05:00:00'),('PER-0503','74361622','DNI','74361622','PAIS-0001','MAMANI MAMANI','AYDEE LIZBETH','2005-10-26','F','932475105','aydee.mamani@edu.pe','Jr. Puno 141','ACTIVO','2025-03-03 05:00:00'),('PER-0504','71582546','DNI','71582546','PAIS-0001','MAMANI MAMANI','MARIBEL CLARITA','2003-12-03','F','943466216','maribel.mamani@edu.pe','Av. Floral 142','ACTIVO','2025-03-04 05:00:00'),('PER-0505','77238645','DNI','77238645','PAIS-0001','MAMANI MAMANI','MILAGROS NAYELY','2000-02-10','F','954557323','milagros.mamani@edu.pe','Calle Lima 143','ACTIVO','2025-03-04 05:00:00'),('PER-0506','73091438','DNI','73091438','PAIS-0001','MAMANI LU Q UE','CRISTIAN JHOEL','2004-04-17','M','965648424','cristian.mamani@edu.pe','Jr. Tacna 144','ACTIVO','2025-03-01 05:00:00'),('PER-0507','72264088','DNI','72264088','PAIS-0001','MAMANI LU Q UE','EDUARDO','2002-06-24','M','976739435','eduardo.mamani@edu.pe','Av. Moquegua 145','ACTIVO','2025-03-01 05:00:00'),('PER-0508','72412936','DNI','72412936','PAIS-0001','MAMANI LU Q UE','ROXANA ERIKA','2001-08-31','F','987820546','roxana.mamani@edu.pe','Urb. Laykakota 146','ACTIVO','2025-03-02 05:00:00'),('PER-0509','74957715','DNI','74957715','PAIS-0001','MAMANI LOPE','YULY GLADYS','2005-11-07','F','998911657','yuly.mamani@edu.pe','Av. Titicaca 147','ACTIVO','2025-03-02 05:00:00'),('PER-0510','48438648','DNI','48438648','PAIS-0001','MAMANI LLANOS','GONZALO JAVIER','2003-01-14','M','909002768','gonzalo.mamani@edu.pe','Jr. Puno 148','ACTIVO','2025-03-03 05:00:00'),('PER-0511','75929874','DNI','75929874','PAIS-0001','MAMANI HUANCOILLO','KARINA ROSMERY','2000-03-21','F','910293882','karina.mamani@edu.pe','Av. Titicaca 149','ACTIVO','2025-03-03 05:00:00'),('PER-0512','76047361','DNI','76047361','PAIS-0001','MAMANI HUANCA','YUDY MARISOL','2004-05-28','F','921384991','yudy.mamani@edu.pe','Calle Huancané 150','ACTIVO','2025-03-04 05:00:00'),('PER-0513','80295602','DNI','80295602','PAIS-0001','MAMANI HUANCA','ALFONSO','2002-07-05','M','932475106','alfonso.mamani@edu.pe','Jr. Lampa 151','ACTIVO','2025-03-04 05:00:00'),('PER-0514','70610161','DNI','70610161','PAIS-0001','MAMANI FLORES','ELIZABETH','2001-09-12','F','943466217','elizabeth.mamani@edu.pe','Av. Manco Cápac 152','ACTIVO','2025-03-01 05:00:00'),('PER-0515','73985249','DNI','73985249','PAIS-0001','MAMANI CUTIMBO','ROCIO GRISELDA','2005-11-19','F','954557324','rocio.mamani@edu.pe','Calle Ilo 153','ACTIVO','2025-03-01 05:00:00'),('PER-0516','44814965','DNI','44814965','PAIS-0001','MAMANI CORI','SULEMA','2003-01-26','F','965648425','sulema.mamani@edu.pe','Jr. Tacna 154','ACTIVO','2025-03-02 05:00:00'),('PER-0517','73323040','DNI','73323040','PAIS-0001','MAMANI CONDORI','EDITH SOLYMAR','2000-04-02','F','976739436','edith.mamani@edu.pe','Av. Moquegua 155','ACTIVO','2025-03-02 05:00:00'),('PER-0518','73740091','DNI','73740091','PAIS-0001','MAMANI COAQUIRA','ALEXANDER','2004-06-09','M','987820547','alexander.mamani@edu.pe','Urb. Laykakota 156','ACTIVO','2025-03-03 05:00:00'),('PER-0519','75517694','DNI','75517694','PAIS-0001','MAMANI CHURATA','MARCOS JHOEL','2002-08-16','M','998911658','marcos.mamani@edu.pe','Av. Arequipa 157','ACTIVO','2025-03-03 05:00:00'),('PER-0520','74449898','DNI','74449898','PAIS-0001','MAMANI CCAMA','JHON KENNEDY','2001-10-23','M','909002769','jhon.mamani3@edu.pe','Calle Melgar 158','ACTIVO','2025-03-04 05:00:00'),('PER-0521','77153059','DNI','77153059','PAIS-0001','MAMANI CATACORA','HILMAR','2005-12-30','M','910293883','hilmar.mamani@edu.pe','Jr. Puno 159','ACTIVO','2025-03-04 05:00:00'),('PER-0522','73770182','DNI','73770182','PAIS-0001','MAMANI CALISAYA','EBER JHON','2003-02-06','M','921384992','eber.mamani@edu.pe','Av. Floral 160','ACTIVO','2025-03-01 05:00:00'),('PER-0523','74238390','DNI','74238390','PAIS-0001','MAMANI CALCINA','ADRIAN JEFERSON','2000-05-13','M','932475107','adrian.mamani@edu.pe','Calle Ilo 161','ACTIVO','2025-03-01 05:00:00'),('PER-0524','73735513','DNI','73735513','PAIS-0001','ORTIZ YANAPA','ALVARO','2002-09-27','M','943466218','alvaro.ortiz@edu.pe','Jr. Lampa 162','ACTIVO','2025-03-02 05:00:00'),('PER-0525','72395510','DNI','72395510','PAIS-0001','ORTIZ MAMANI','KENYI MIDWAR','2001-12-04','M','954557325','kenyi.ortiz@edu.pe','Av. Manco Cápac 163','ACTIVO','2025-03-02 05:00:00'),('PER-0526','72433637','DNI','72433637','PAIS-0001','OSNAYO VALERIANO','FLOR DE MARIA','2005-02-11','F','965648426','flor.osnayo@edu.pe','Calle Ilo 164','ACTIVO','2025-03-03 05:00:00'),('PER-0527','75446369','DNI','75446369','PAIS-0001','OTAZU PARI','NIXON JHOE','2003-04-18','M','976739437','nixon.otazu@edu.pe','Jr. Tacna 165','ACTIVO','2025-03-03 05:00:00'),('PER-0528','44649792','DNI','44649792','PAIS-0001','PACCO MAMANI','DAVID','2000-06-25','M','987820548','david.pacco@edu.pe','Av. Moquegua 166','ACTIVO','2025-03-04 05:00:00'),('PER-0529','70221720','DNI','70221720','PAIS-0001','PACHECO PALOMINO','DINA KARINA','2004-08-31','F','998911659','dina.pacheco@edu.pe','Urb. Laykakota 167','ACTIVO','2025-03-04 05:00:00'),('PER-0530','74854262','DNI','74854262','PAIS-0001','PACHO QUISPE','MILTON DIEGO','2002-11-07','M','909002770','milton.pacho@edu.pe','Av. Arequipa 168','ACTIVO','2025-03-01 05:00:00'),('PER-0531','70318265','DNI','70318265','PAIS-0001','PACHO MENDOZA','TATIANA ARACELY','2001-01-14','F','910293884','tatiana.pacho@edu.pe','Calle Melgar 169','ACTIVO','2025-03-01 05:00:00'),('PER-0532','70599857','DNI','70599857','PAIS-0001','CAYTANO ARNEZ','MIRELLY LUCIA','2005-03-21','F','921384993','mirelly.caytano@edu.pe','Jr. Puno 170','ACTIVO','2025-03-02 05:00:00'),('PER-0533','70610694','DNI','70610694','PAIS-0001','CCACCASACA LAURA','ALEX JHAIR','2003-05-28','M','932475108','alex.ccaccasaca@edu.pe','Av. Titicaca 171','ACTIVO','2025-03-02 05:00:00'),('PER-0534','75959751','DNI','75959751','PAIS-0001','CCALLA MAMANI','LUZ HEIDY','2000-07-05','F','943466219','luz.ccalla@edu.pe','Calle Huancané 172','ACTIVO','2025-03-03 05:00:00'),('PER-0535','71456138','DNI','71456138','PAIS-0001','CCAMA MENDOZA','EDU DANIEL','2004-09-11','M','954557326','edu.ccama@edu.pe','Jr. Lampa 173','ACTIVO','2025-03-03 05:00:00'),('PER-0536','70854512','DNI','70854512','PAIS-0001','CCAMA JUAREZ','GINO MENLY','2002-11-18','M','965648427','gino.ccama@edu.pe','Av. Manco Cápac 174','ACTIVO','2025-03-04 05:00:00'),('PER-0537','73422809','DNI','73422809','PAIS-0001','CCAMA FLORES','RICHARD PAUL','2001-01-25','M','976739438','richard.ccama@edu.pe','Calle Ilo 175','ACTIVO','2025-03-04 05:00:00'),('PER-0538','71807506','DNI','71807506','PAIS-0001','CCAMA CJUNO','NELIDA LISBETH','2005-04-01','F','987820549','nelida.ccama@edu.pe','Jr. Tacna 176','ACTIVO','2025-03-01 05:00:00'),('PER-0539','73965906','DNI','73965906','PAIS-0001','CCAMA CHOQUE','SELENA YAHAIRA','2003-06-08','F','998911660','selena.ccama@edu.pe','Av. Moquegua 177','ACTIVO','2025-03-01 05:00:00'),('PER-0540','70474061','DNI','70474061','PAIS-0001','CCAMA CHAMBI','YULMA YHOMARA','2000-08-15','F','909002771','yulma.ccama@edu.pe','Urb. Laykakota 178','ACTIVO','2025-03-02 05:00:00'),('PER-0541','72862940','DNI','72862940','PAIS-0001','TICONA TICONA','VANESSA GUADALUPE','2004-10-22','F','910293885','vanessa.ticona@edu.pe','Av. Arequipa 179','ACTIVO','2025-03-02 05:00:00'),('PER-0542','47216143','DNI','47216143','PAIS-0001','TICONA JOSEC','EUSEBIO','2002-12-29','M','921384994','eusebio.ticona@edu.pe','Calle Melgar 180','ACTIVO','2025-03-03 05:00:00'),('PER-0543','74351231','DNI','74351231','PAIS-0001','TICONA HUANCAPAZA','AXEL THAIEL','2001-03-07','M','932475109','axel.ticona@edu.pe','Jr. Puno 181','ACTIVO','2025-03-03 05:00:00'),('PER-0544','76814856','DNI','76814856','PAIS-0001','TICONA ENCINAS','YOSELIN','2005-05-14','F','943466220','yoselin.ticona@edu.pe','Av. Floral 182','ACTIVO','2025-03-04 05:00:00'),('PER-0545','77031474','DNI','77031474','PAIS-0001','TIPULA TIPULA','YESSICA YUDY','2003-07-21','F','954557327','yessica.tipula@edu.pe','Calle Lima 183','ACTIVO','2025-03-04 05:00:00'),('PER-0546','71958360','DNI','71958360','PAIS-0001','TITE PERALTA','EDSON JAVIER','2000-09-28','M','965648428','edson.tite@edu.pe','Jr. Tacna 184','ACTIVO','2025-03-01 05:00:00'),('PER-0547','71945030','DNI','71945030','PAIS-0001','TITI CHAMBI','JUDITH MARITZA','2004-12-04','F','976739439','judith.titi@edu.pe','Av. Moquegua 185','ACTIVO','2025-03-01 05:00:00'),('PER-0548','73504638','DNI','73504638','PAIS-0001','TONCONI POMA','NOHELIA ELIANA','2002-02-11','F','987820550','nohelia.tonconi@edu.pe','Urb. Laykakota 186','ACTIVO','2025-03-02 05:00:00'),('PER-0549','74465707','DNI','74465707','PAIS-0001','TORRES CHUI','JULIO CESAR','2001-04-18','M','998911661','julio.torres@edu.pe','Av. Arequipa 187','ACTIVO','2025-03-02 05:00:00'),('PER-0568','74465708','DNI','74465708','PAIS-0001','MEDINA CCAMA','KATHERIN LEYDE','2005-10-25','F','987820552','katherin.medina@edu.pe','Av. Arequipa 206','ACTIVO','2025-03-04 05:00:00');
/*!40000 ALTER TABLE `personas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id_rol` varchar(10) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `nivel_acceso` int DEFAULT '1',
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES ('ROL-0001','Admin',10),('ROL-0002','Docente',5),('ROL-0003','Alumno',1),('ROL-0004','Apoderado',1),('ROL-0005','Secretaría',3);
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `secciones`
--

DROP TABLE IF EXISTS `secciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `secciones` (
  `id_seccion` varchar(10) NOT NULL,
  `id_grado` varchar(10) NOT NULL,
  `id_ano_escolar` varchar(10) NOT NULL,
  `codigo` varchar(10) NOT NULL,
  `capacidad_maxima` int DEFAULT '30',
  `estado` enum('ACTIVA','INACTIVA') DEFAULT 'ACTIVA',
  PRIMARY KEY (`id_seccion`),
  UNIQUE KEY `uk_seccion_ano` (`id_grado`,`id_ano_escolar`,`codigo`),
  KEY `id_ano_escolar` (`id_ano_escolar`),
  CONSTRAINT `secciones_ibfk_1` FOREIGN KEY (`id_grado`) REFERENCES `grados` (`id_grado`),
  CONSTRAINT `secciones_ibfk_2` FOREIGN KEY (`id_ano_escolar`) REFERENCES `anos_escolares` (`id_ano_escolar`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `secciones`
--

LOCK TABLES `secciones` WRITE;
/*!40000 ALTER TABLE `secciones` DISABLE KEYS */;
INSERT INTO `secciones` VALUES ('SEC-0001','GRA-0004','ANO-0001','A',25,'INACTIVA'),('SEC-0002','GRA-0004','ANO-0001','B',25,'INACTIVA'),('SEC-0003','GRA-0005','ANO-0001','A',25,'INACTIVA'),('SEC-0004','GRA-0008','ANO-0001','A',30,'INACTIVA'),('SEC-0005','GRA-0010','ANO-0001','A',25,'INACTIVA'),('SEC-0006','GRA-0012','ANO-0001','A',25,'INACTIVA'),('SEC-0007','GRA-0005','ANO-0002','A',25,'ACTIVA'),('SEC-0008','GRA-0005','ANO-0002','B',25,'ACTIVA'),('SEC-0009','GRA-0006','ANO-0002','A',25,'ACTIVA'),('SEC-0010','GRA-0009','ANO-0002','A',30,'ACTIVA'),('SEC-0011','GRA-0011','ANO-0002','A',25,'ACTIVA'),('SEC-0012','GRA-0013','ANO-0002','A',25,'ACTIVA'),('SEC-0013','GRA-0014','ANO-0002','A',25,'ACTIVA'),('SEC-0014','GRA-0014','ANO-0002','B',25,'ACTIVA');
/*!40000 ALTER TABLE `secciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `secuencias`
--

DROP TABLE IF EXISTS `secuencias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `secuencias` (
  `tabla` varchar(50) NOT NULL,
  `ultimo_valor` int DEFAULT '0',
  `prefijo` varchar(10) NOT NULL,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`tabla`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `secuencias`
--

LOCK TABLES `secuencias` WRITE;
/*!40000 ALTER TABLE `secuencias` DISABLE KEYS */;
INSERT INTO `secuencias` VALUES ('AMB',14,'AMB','2025-12-18 09:30:00'),('ANO',2,'ANO','2025-12-18 09:30:00'),('APO',15,'APO','2025-12-18 09:30:00'),('ARE',0,'ARE','2025-12-18 09:29:10'),('ASIS',25,'ASIS','2025-12-18 09:30:00'),('CAL',25,'CAL','2025-12-18 09:30:00'),('CG',37,'CG','2025-12-18 09:30:00'),('CON',0,'CON','2025-12-18 09:29:10'),('CUR',22,'CUR','2025-12-18 09:30:00'),('DEH',30,'DEH','2025-12-18 09:30:00'),('DIA',0,'DIA','2025-12-18 09:29:10'),('DOC',12,'DOC','2025-12-18 09:30:00'),('ESAP',19,'ESAP','2025-12-18 09:30:00'),('EST',32,'EST','2025-12-18 09:30:00'),('EVAL',5,'EVAL','2025-12-18 09:30:00'),('GRA',14,'GRA','2025-12-18 09:30:00'),('HOB',6,'HOB','2025-12-18 09:30:00'),('HOR',0,'HOR','2025-12-18 09:29:10'),('MAT',25,'MAT','2025-12-18 09:30:00'),('MIG',5,'MIG','2025-12-18 09:30:00'),('NIV',0,'NIV','2025-12-18 09:29:10'),('OBL',16,'OBL','2025-12-18 09:30:00'),('PAG',10,'PAG','2025-12-18 09:30:00'),('PAIS',10,'PAIS','2025-12-18 09:27:30'),('PER',59,'PER','2025-12-18 09:30:00'),('PERI',7,'PERI','2025-12-18 09:30:00'),('ROL',0,'ROL','2025-12-18 09:29:10'),('SEC',14,'SEC','2025-12-18 09:30:00'),('USU',13,'USU','2025-12-18 09:30:00');
/*!40000 ALTER TABLE `secuencias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` varchar(10) NOT NULL,
  `id_persona` varchar(10) DEFAULT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `id_rol` varchar(10) NOT NULL,
  `estado` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `id_persona` (`id_persona`),
  KEY `id_rol` (`id_rol`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`id_persona`) REFERENCES `personas` (`id_persona`),
  CONSTRAINT `usuarios_ibfk_2` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES ('USU-0001','PER-0003','crodriguez','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9','ROL-0001','ACTIVO'),('USU-0002','PER-0004','agomez','becf77f3ec82a43422b7712134d1860e3205c6ce778b08417a7389b43f2b4661','ROL-0002','ACTIVO'),('USU-0003','PER-0005','ltorres','9228105f4ea40ae4b70fde55ee2caf4495c1f188333c41ef566417ab04819f56','ROL-0003','ACTIVO'),('USU-0004','PER-0006','rmendoza','f745bdd976f24659ffbe4e6a007f6534362f4d381de9e6439b0f2fd36c849d0d','ROL-0003','ACTIVO'),('USU-0005','PER-0007','jsilva','7764bf5ce91755dfa168cef81d61c9c7b38cba092aa75f09259e1017955886c7','ROL-0003','ACTIVO'),('USU-0006','PER-0008','pcastro','225655ad3b5105e2ad76aeb97eec22f417aa23ff9fb4af392ce8f96244798945','ROL-0003','ACTIVO'),('USU-0007','PER-0009','mjohnson','cde383eee8ee7a4400adf7a15f716f179a2eb97646b37e089eb8d6d04e663416','ROL-0003','ACTIVO'),('USU-0008','PER-0010','mdubois','00624b02e1f9b996a3278f559d5d55313552ad2c0bafc82adfd975c12df61eaf','ROL-0003','ACTIVO'),('USU-0009','PER-0045','rlopez','fcf730b6d95236ecd3c9fc2d92d7b6b2bb061514961aec041d6c7a7192f592e4','ROL-0004','ACTIVO'),('USU-0010','PER-0046','emartinez','12878c3034fc41f3fdd1f5084dbbfe401d3a2f035eb6899ce4eba911523d3fdf','ROL-0005','ACTIVO'),('USU-0011','PER-0047','mgarcia','5f17a56ecd4055745dc4d9a6e8696e4aeb2d88286fdb9116290ffbd7669e44e1','ROL-0005','ACTIVO'),('USU-0012','PER-0015','jlopez','53d7bf5748006560a00ea4bc8921faa4e55a7f13e823980e011aa210b187719e','ROL-0006','ACTIVO'),('USU-0013','PER-0016','smartinez','0d64a2b176196ae65018588feff2a7f9e17bb43fd916bd6ba3147474b3d1e0c4','ROL-0006','ACTIVO');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vista_docentes_completo`
--

DROP TABLE IF EXISTS `vista_docentes_completo`;
/*!50001 DROP VIEW IF EXISTS `vista_docentes_completo`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vista_docentes_completo` AS SELECT 
 1 AS `id_docente`,
 1 AS `codigo_docente`,
 1 AS `nombre_completo`,
 1 AS `tipo_documento`,
 1 AS `numero_documento`,
 1 AS `dni`,
 1 AS `fecha_nacimiento`,
 1 AS `edad`,
 1 AS `genero`,
 1 AS `telefono`,
 1 AS `email`,
 1 AS `pais`,
 1 AS `especialidad`,
 1 AS `estado_docente`,
 1 AS `estado_persona`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vista_estudiantes_completo`
--

DROP TABLE IF EXISTS `vista_estudiantes_completo`;
/*!50001 DROP VIEW IF EXISTS `vista_estudiantes_completo`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vista_estudiantes_completo` AS SELECT 
 1 AS `id_estudiante`,
 1 AS `codigo_estudiante`,
 1 AS `nombre_completo`,
 1 AS `tipo_documento`,
 1 AS `numero_documento`,
 1 AS `dni`,
 1 AS `fecha_nacimiento`,
 1 AS `edad`,
 1 AS `genero`,
 1 AS `telefono`,
 1 AS `email`,
 1 AS `pais_residencia`,
 1 AS `pais_origen`,
 1 AS `tipo_estudiante`,
 1 AS `fecha_ingreso`,
 1 AS `estado_estudiante`,
 1 AS `estado_persona`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vista_estudiantes_internacionales`
--

DROP TABLE IF EXISTS `vista_estudiantes_internacionales`;
/*!50001 DROP VIEW IF EXISTS `vista_estudiantes_internacionales`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vista_estudiantes_internacionales` AS SELECT 
 1 AS `id_estudiante`,
 1 AS `codigo_estudiante`,
 1 AS `nombre_completo`,
 1 AS `tipo_documento`,
 1 AS `numero_documento`,
 1 AS `pais_origen`,
 1 AS `nacionalidad`,
 1 AS `pais_residencia`,
 1 AS `fecha_nacimiento`,
 1 AS `telefono`,
 1 AS `email`,
 1 AS `fecha_ingreso`,
 1 AS `estado`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vista_docentes_completo`
--

/*!50001 DROP VIEW IF EXISTS `vista_docentes_completo`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`dbeaver`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vista_docentes_completo` AS select `d`.`id_docente` AS `id_docente`,`d`.`codigo_docente` AS `codigo_docente`,concat(`p`.`nombres`,' ',`p`.`apellidos`) AS `nombre_completo`,`p`.`tipo_documento` AS `tipo_documento`,`p`.`numero_documento` AS `numero_documento`,`p`.`dni` AS `dni`,`p`.`fecha_nacimiento` AS `fecha_nacimiento`,timestampdiff(YEAR,`p`.`fecha_nacimiento`,curdate()) AS `edad`,`p`.`genero` AS `genero`,`p`.`telefono` AS `telefono`,`p`.`email` AS `email`,`pa`.`nombre` AS `pais`,`d`.`especialidad` AS `especialidad`,`d`.`estado` AS `estado_docente`,`p`.`estado` AS `estado_persona` from ((`docentes` `d` join `personas` `p` on((`d`.`id_persona` = `p`.`id_persona`))) left join `paises` `pa` on((`p`.`id_pais` = `pa`.`id_pais`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vista_estudiantes_completo`
--

/*!50001 DROP VIEW IF EXISTS `vista_estudiantes_completo`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`dbeaver`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vista_estudiantes_completo` AS select `e`.`id_estudiante` AS `id_estudiante`,`e`.`codigo_estudiante` AS `codigo_estudiante`,concat(`p`.`nombres`,' ',`p`.`apellidos`) AS `nombre_completo`,`p`.`tipo_documento` AS `tipo_documento`,`p`.`numero_documento` AS `numero_documento`,`p`.`dni` AS `dni`,`p`.`fecha_nacimiento` AS `fecha_nacimiento`,timestampdiff(YEAR,`p`.`fecha_nacimiento`,curdate()) AS `edad`,`p`.`genero` AS `genero`,`p`.`telefono` AS `telefono`,`p`.`email` AS `email`,`pa_res`.`nombre` AS `pais_residencia`,`pa_ori`.`nombre` AS `pais_origen`,(case when `e`.`es_internacional` then 'INTERNACIONAL' else 'NACIONAL' end) AS `tipo_estudiante`,`e`.`fecha_ingreso` AS `fecha_ingreso`,`e`.`estado` AS `estado_estudiante`,`p`.`estado` AS `estado_persona` from (((`estudiantes` `e` join `personas` `p` on((`e`.`id_persona` = `p`.`id_persona`))) left join `paises` `pa_res` on((`p`.`id_pais` = `pa_res`.`id_pais`))) left join `paises` `pa_ori` on((`e`.`id_pais_origen` = `pa_ori`.`id_pais`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vista_estudiantes_internacionales`
--

/*!50001 DROP VIEW IF EXISTS `vista_estudiantes_internacionales`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`dbeaver`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vista_estudiantes_internacionales` AS select `e`.`id_estudiante` AS `id_estudiante`,`e`.`codigo_estudiante` AS `codigo_estudiante`,concat(`p`.`nombres`,' ',`p`.`apellidos`) AS `nombre_completo`,`p`.`tipo_documento` AS `tipo_documento`,`p`.`numero_documento` AS `numero_documento`,`pa_ori`.`nombre` AS `pais_origen`,`pa_ori`.`nacionalidad` AS `nacionalidad`,`pa_res`.`nombre` AS `pais_residencia`,`p`.`fecha_nacimiento` AS `fecha_nacimiento`,`p`.`telefono` AS `telefono`,`p`.`email` AS `email`,`e`.`fecha_ingreso` AS `fecha_ingreso`,`e`.`estado` AS `estado` from (((`estudiantes` `e` join `personas` `p` on((`e`.`id_persona` = `p`.`id_persona`))) left join `paises` `pa_ori` on((`e`.`id_pais_origen` = `pa_ori`.`id_pais`))) left join `paises` `pa_res` on((`p`.`id_pais` = `pa_res`.`id_pais`))) where (`e`.`es_internacional` = true) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-24  8:05:09
