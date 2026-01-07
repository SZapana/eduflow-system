import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET all secciones with full details and enrollment count
export async function GET() {
    try {
        const db = getDatabase();
        const secciones = db.prepare(`
            SELECT 
                s.id_seccion,
                s.codigo,
                s.capacidad_maxima,
                s.capacidad_maxima as capacidad,
                s.estado,
                g.id_grado,
                g.nombre as grado_nombre,
                n.id_nivel,
                n.nombre as nivel_nombre,
                ae.id_ano_escolar,
                ae.nombre as ano_escolar_nombre,
                ae.nombre as ano_nombre,
                ae.estado as ano_estado,
                (SELECT COUNT(*) FROM matriculas m WHERE m.id_seccion = s.id_seccion AND m.estado = 'ACTIVA') as matriculados
            FROM secciones s
            INNER JOIN grados g ON s.id_grado = g.id_grado
            INNER JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            ORDER BY ae.fecha_inicio DESC, n.nombre, g.nombre, s.codigo
        `).all();

        return NextResponse.json(secciones);
    } catch (error) {
        console.error('Error fetching secciones:', error);
        return NextResponse.json(
            { error: 'Error al obtener secciones' },
            { status: 500 }
        );
    }
}
