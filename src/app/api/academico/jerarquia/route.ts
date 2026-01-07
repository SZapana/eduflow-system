import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET academic hierarchy with student counts
export async function GET() {
    try {
        const db = getDatabase();

        // Get levels with grades
        const niveles = db.prepare(`
            SELECT 
                n.id_nivel,
                n.nombre as nivel_nombre,
                (SELECT COUNT(DISTINCT m.id_estudiante) 
                 FROM matriculas m 
                 JOIN secciones s ON m.id_seccion = s.id_seccion 
                 JOIN grados g ON s.id_grado = g.id_grado 
                 WHERE g.id_nivel = n.id_nivel AND m.estado = 'ACTIVA') as total_estudiantes
            FROM niveles_educativos n
            ORDER BY n.id_nivel
        `).all();

        // Get grades with sections
        const grados = db.prepare(`
            SELECT 
                g.id_grado,
                g.id_nivel,
                g.nombre as grado_nombre,
                g.orden,
                (SELECT COUNT(DISTINCT m.id_estudiante) 
                 FROM matriculas m 
                 JOIN secciones s ON m.id_seccion = s.id_seccion 
                 WHERE s.id_grado = g.id_grado AND m.estado = 'ACTIVA') as total_estudiantes
            FROM grados g
            ORDER BY g.id_nivel, g.orden
        `).all();

        // Get sections with student count
        const secciones = db.prepare(`
            SELECT 
                s.id_seccion,
                s.id_grado,
                s.codigo,
                s.capacidad_maxima as capacidad,
                s.estado,
                ae.nombre as ano_escolar,
                ae.id_ano_escolar,
                (SELECT COUNT(*) FROM matriculas m WHERE m.id_seccion = s.id_seccion AND m.estado = 'ACTIVA') as total_estudiantes
            FROM secciones s
            JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE ae.estado = 'EN_CURSO'
            ORDER BY s.codigo
        `).all();

        // Get students by section (matriculados)
        const estudiantesPorSeccion = db.prepare(`
            SELECT 
                m.id_seccion,
                e.id_estudiante,
                e.codigo_estudiante,
                e.es_internacional,
                e.estado as estado_estudiante,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.email,
                p.telefono,
                m.estado as estado_matricula,
                m.fecha_matricula
            FROM matriculas m
            JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            JOIN personas p ON e.id_persona = p.id_persona
            WHERE m.estado = 'ACTIVA'
            ORDER BY p.apellidos, p.nombres
        `).all();

        // Build hierarchy
        const jerarquia = (niveles as { id_nivel: string; nivel_nombre: string; total_estudiantes: number }[]).map(nivel => ({
            ...nivel,
            grados: (grados as { id_grado: string; id_nivel: string; grado_nombre: string; orden: number; total_estudiantes: number }[])
                .filter(g => g.id_nivel === nivel.id_nivel)
                .map(grado => ({
                    ...grado,
                    secciones: (secciones as { id_seccion: string; id_grado: string; codigo: string; capacidad: number; total_estudiantes: number; ano_escolar: string }[])
                        .filter(s => s.id_grado === grado.id_grado)
                        .map(seccion => ({
                            ...seccion,
                            estudiantes: (estudiantesPorSeccion as { id_seccion: string }[])
                                .filter(est => est.id_seccion === seccion.id_seccion)
                        }))
                }))
        }));

        return NextResponse.json({
            jerarquia,
            estadisticas: {
                total_niveles: niveles.length,
                total_grados: grados.length,
                total_secciones: secciones.length,
                total_estudiantes_matriculados: estudiantesPorSeccion.length
            }
        });
    } catch (error) {
        console.error('Error fetching hierarchy:', error);
        return NextResponse.json({ error: 'Error al obtener jerarquía' }, { status: 500 });
    }
}
