import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// GET matriculas for a student
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        const matriculas = db.prepare(`
      SELECT 
        m.*,
        s.codigo as seccion_codigo,
        g.nombre as grado_nombre,
        a.nombre as ano_nombre
      FROM matriculas m
      JOIN secciones s ON m.id_seccion = s.id_seccion
      JOIN grados g ON s.id_grado = g.id_grado
      JOIN anos_escolares a ON s.id_ano_escolar = a.id_ano_escolar
      WHERE m.id_estudiante = ?
      ORDER BY m.fecha_matricula DESC
    `).all(params.id);

        return NextResponse.json(matriculas);
    } catch (error) {
        console.error('Error fetching matriculas:', error);
        return NextResponse.json(
            { error: 'Error al obtener matrículas' },
            { status: 500 }
        );
    }
}
