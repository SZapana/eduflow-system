import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    try {
        const db = getDatabase();
        const usuarios = db.prepare(`
      SELECT 
        u.id_usuario,
        u.username,
        u.estado,
        r.nombre as rol_nombre,
        COALESCE(p.nombres || ' ' || p.apellidos, 'Sin vincular') as persona_nombre
      FROM usuarios u
      JOIN roles r ON u.id_rol = r.id_rol
      LEFT JOIN personas p ON u.id_persona = p.id_persona
      ORDER BY u.username
    `).all();

        return NextResponse.json(usuarios);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching users' }, { status: 500 });
    }
}
