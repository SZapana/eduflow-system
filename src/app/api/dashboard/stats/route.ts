import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    try {
        const db = getDatabase();

        // Estudiantes stats
        const estudiantes = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE estado = ?').get('MATRICULADO') as { count: number };
        const estudiantesRetirados = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE estado = ?').get('RETIRADO') as { count: number };
        const estudiantesGraduados = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE estado = ?').get('GRADUADO') as { count: number };
        const estudiantesInternacionales = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE es_internacional = 1').get() as { count: number };
        const estudiantesNacionales = db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE es_internacional = 0').get() as { count: number };

        // Gender distribution
        const generoMasculino = db.prepare(`
            SELECT COUNT(*) as count FROM estudiantes e 
            JOIN personas p ON e.id_persona = p.id_persona 
            WHERE p.genero = 'M'
        `).get() as { count: number };
        const generoFemenino = db.prepare(`
            SELECT COUNT(*) as count FROM estudiantes e 
            JOIN personas p ON e.id_persona = p.id_persona 
            WHERE p.genero = 'F'
        `).get() as { count: number };

        // Docentes stats
        const docentes = db.prepare('SELECT COUNT(*) as count FROM docentes WHERE estado = ?').get('ACTIVO') as { count: number };
        const docentesInactivos = db.prepare('SELECT COUNT(*) as count FROM docentes WHERE estado = ?').get('INACTIVO') as { count: number };

        // Cursos stats
        const cursos = db.prepare('SELECT COUNT(*) as count FROM cursos').get() as { count: number };

        // Pagos stats
        const pagos_pendientes = db.prepare('SELECT COUNT(*) as count FROM obligaciones_pago WHERE estado = ?').get('PENDIENTE') as { count: number };
        const pagos_vencidos = db.prepare('SELECT COUNT(*) as count FROM obligaciones_pago WHERE estado = ?').get('VENCIDO') as { count: number };
        const pagos_pagados = db.prepare('SELECT COUNT(*) as count FROM obligaciones_pago WHERE estado = ?').get('PAGADO') as { count: number };

        const monto_pendiente = db.prepare(`
            SELECT COALESCE(SUM(monto_pendiente), 0) as total FROM obligaciones_pago WHERE estado = 'PENDIENTE'
        `).get() as { total: number };
        const monto_vencido = db.prepare(`
            SELECT COALESCE(SUM(monto_pendiente), 0) as total FROM obligaciones_pago WHERE estado = 'VENCIDO'
        `).get() as { total: number };

        // Secciones stats
        const secciones = db.prepare('SELECT COUNT(*) as count FROM secciones WHERE estado = ?').get('ACTIVA') as { count: number };

        // Matriculas activas
        const matriculas_activas = db.prepare('SELECT COUNT(*) as count FROM matriculas WHERE estado = ?').get('ACTIVA') as { count: number };

        // Distribución por nivel
        const distribucion_nivel = db.prepare(`
            SELECT n.nombre, COUNT(e.id_estudiante) as cantidad
            FROM niveles_educativos n
            LEFT JOIN grados g ON n.id_nivel = g.id_nivel
            LEFT JOIN secciones s ON g.id_grado = s.id_grado
            LEFT JOIN matriculas m ON s.id_seccion = m.id_seccion AND m.estado = 'ACTIVA'
            LEFT JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            GROUP BY n.id_nivel, n.nombre
            ORDER BY n.orden
        `).all() as { nombre: string; cantidad: number }[];

        // Docentes por especialidad
        const docentes_especialidad = db.prepare(`
            SELECT especialidad, COUNT(*) as cantidad
            FROM docentes
            WHERE estado = 'ACTIVO' AND especialidad IS NOT NULL
            GROUP BY especialidad
            ORDER BY cantidad DESC
        `).all() as { especialidad: string; cantidad: number }[];

        // Ambientes por tipo
        const ambientes_tipo = db.prepare(`
            SELECT tipo, COUNT(*) as cantidad
            FROM ambientes
            WHERE estado = 'DISPONIBLE'
            GROUP BY tipo
        `).all() as { tipo: string; cantidad: number }[];

        return NextResponse.json({
            // Básicos
            estudiantes: estudiantes?.count || 0,
            docentes: docentes?.count || 0,
            cursos: cursos?.count || 0,
            pagos_pendientes: pagos_pendientes?.count || 0,

            // Estudiantes detallado
            estudiantes_detalle: {
                matriculados: estudiantes?.count || 0,
                retirados: estudiantesRetirados?.count || 0,
                graduados: estudiantesGraduados?.count || 0,
                internacionales: estudiantesInternacionales?.count || 0,
                nacionales: estudiantesNacionales?.count || 0,
            },

            // Género
            genero: {
                masculino: generoMasculino?.count || 0,
                femenino: generoFemenino?.count || 0,
            },

            // Docentes detallado
            docentes_detalle: {
                activos: docentes?.count || 0,
                inactivos: docentesInactivos?.count || 0,
                por_especialidad: docentes_especialidad,
            },

            // Pagos detallado
            pagos_detalle: {
                pendientes: pagos_pendientes?.count || 0,
                vencidos: pagos_vencidos?.count || 0,
                pagados: pagos_pagados?.count || 0,
                monto_pendiente: monto_pendiente?.total || 0,
                monto_vencido: monto_vencido?.total || 0,
            },

            // Académico
            secciones_activas: secciones?.count || 0,
            matriculas_activas: matriculas_activas?.count || 0,
            distribucion_nivel,
            ambientes_tipo,
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json({
            estudiantes: 0,
            docentes: 0,
            cursos: 0,
            pagos_pendientes: 0
        });
    }
}
