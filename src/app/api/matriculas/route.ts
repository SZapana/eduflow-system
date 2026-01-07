import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, generateId } from '@/lib/db';

// GET all matriculas with full details
export async function GET(request: NextRequest) {
    try {
        const db = getDatabase();
        const { searchParams } = new URL(request.url);
        const id_seccion = searchParams.get('seccion');
        const id_ano_escolar = searchParams.get('ano');
        const estado = searchParams.get('estado');

        let query = `
            SELECT 
                m.id_matricula,
                m.id_estudiante,
                m.id_seccion,
                m.fecha_matricula,
                m.estado,
                e.codigo_estudiante,
                e.es_internacional,
                p.nombres,
                p.apellidos,
                p.numero_documento,
                p.tipo_documento,
                s.codigo as seccion_codigo,
                g.nombre as grado_nombre,
                g.id_grado,
                n.nombre as nivel_nombre,
                ae.nombre as ano_escolar_nombre,
                ae.id_ano_escolar
            FROM matriculas m
            INNER JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            INNER JOIN grados g ON s.id_grado = g.id_grado
            INNER JOIN niveles_educativos n ON g.id_nivel = n.id_nivel
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE 1=1
        `;

        const params: string[] = [];

        if (id_seccion) {
            query += ' AND m.id_seccion = ?';
            params.push(id_seccion);
        }
        if (id_ano_escolar) {
            query += ' AND ae.id_ano_escolar = ?';
            params.push(id_ano_escolar);
        }
        if (estado) {
            query += ' AND m.estado = ?';
            params.push(estado);
        }

        query += ' ORDER BY ae.nombre DESC, g.nombre, s.codigo, p.apellidos';

        const matriculas = db.prepare(query).all(...params);

        return NextResponse.json(matriculas);
    } catch (error) {
        console.error('Error fetching matriculas:', error);
        return NextResponse.json(
            { error: 'Error al obtener matrículas' },
            { status: 500 }
        );
    }
}

// POST create new matricula
export async function POST(request: NextRequest) {
    try {
        const data = await request.json();
        const db = getDatabase();

        // Verify student exists
        const estudiante = db.prepare('SELECT id_estudiante, estado FROM estudiantes WHERE id_estudiante = ?').get(data.id_estudiante);
        if (!estudiante) {
            return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 });
        }

        // Verify section exists
        const seccion = db.prepare(`
            SELECT s.id_seccion, s.capacidad_maxima, ae.id_ano_escolar 
            FROM secciones s 
            INNER JOIN anos_escolares ae ON s.id_ano_escolar = ae.id_ano_escolar
            WHERE s.id_seccion = ?
        `).get(data.id_seccion) as { id_seccion: string; capacidad_maxima: number; id_ano_escolar: string } | undefined;

        if (!seccion) {
            return NextResponse.json({ error: 'Sección no encontrada' }, { status: 404 });
        }

        // Check if student already has active matricula in this year
        const yaMatriculado = db.prepare(`
            SELECT m.id_matricula FROM matriculas m
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            WHERE m.id_estudiante = ? AND s.id_ano_escolar = ? AND m.estado = 'ACTIVA'
        `).get(data.id_estudiante, seccion.id_ano_escolar);

        if (yaMatriculado) {
            return NextResponse.json({ error: 'El estudiante ya tiene una matrícula activa este año' }, { status: 400 });
        }

        // Check section capacity
        const matriculados = db.prepare(`
            SELECT COUNT(*) as total FROM matriculas WHERE id_seccion = ? AND estado = 'ACTIVA'
        `).get(data.id_seccion) as { total: number };

        if (seccion.capacidad_maxima && matriculados.total >= seccion.capacidad_maxima) {
            return NextResponse.json({ error: 'La sección ha alcanzado su capacidad máxima' }, { status: 400 });
        }

        // Create matricula
        const id = generateId('MAT');
        const fecha = data.fecha_matricula || new Date().toISOString().split('T')[0];

        db.prepare(`
            INSERT INTO matriculas (id_matricula, id_estudiante, id_seccion, fecha_matricula, estado)
            VALUES (?, ?, ?, ?, 'ACTIVA')
        `).run(id, data.id_estudiante, data.id_seccion, fecha);

        // Update student status to MATRICULADO
        db.prepare(`UPDATE estudiantes SET estado = 'MATRICULADO' WHERE id_estudiante = ?`).run(data.id_estudiante);

        // Generate Payment Obligation if requested
        if (data.generar_cobro) {
            // Find Matricula Concept
            const concepto = db.prepare(`SELECT * FROM conceptos_pago WHERE tipo = 'MATRICULA' LIMIT 1`).get() as any;

            if (concepto) {
                const id_obligacion = generateId('OBL');
                // Due date: 30 days from now default
                const fecha_vencimiento = new Date();
                fecha_vencimiento.setDate(fecha_vencimiento.getDate() + 30);

                db.prepare(`
                    INSERT INTO obligaciones_pago (
                        id_obligacion, id_estudiante, id_concepto, 
                        monto_original, monto_pendiente, fecha_vencimiento, estado
                    ) VALUES (?, ?, ?, ?, ?, ?, 'PENDIENTE')
                `).run(
                    id_obligacion,
                    data.id_estudiante,
                    concepto.id_concepto,
                    concepto.monto_base,
                    concepto.monto_base,
                    fecha_vencimiento.toISOString().split('T')[0]
                );
            }
        }

        const matricula = db.prepare(`
            SELECT m.*, e.codigo_estudiante, p.nombres, p.apellidos, s.codigo as seccion_codigo
            FROM matriculas m
            INNER JOIN estudiantes e ON m.id_estudiante = e.id_estudiante
            INNER JOIN personas p ON e.id_persona = p.id_persona
            INNER JOIN secciones s ON m.id_seccion = s.id_seccion
            WHERE m.id_matricula = ?
        `).get(id);

        return NextResponse.json(matricula, { status: 201 });
    } catch (error) {
        console.error('Error creating matricula:', error);
        return NextResponse.json({ error: 'Error al crear matrícula' }, { status: 500 });
    }
}
