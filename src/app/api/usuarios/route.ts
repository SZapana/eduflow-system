import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import { createUser } from '@/lib/auth';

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, id_rol, id_persona } = body;

    if (!username || !password || !id_rol) {
      return NextResponse.json(
        { error: 'Usuario, contraseña y rol son requeridos' },
        { status: 400 }
      );
    }

    const newUser = await createUser(username, password, id_rol, id_persona);

    return NextResponse.json(newUser, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Error al crear usuario' },
      { status: 500 }
    );
  }
}
