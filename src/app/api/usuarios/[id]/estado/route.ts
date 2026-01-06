import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { estado } = await request.json();
        const db = getDatabase();

        // Prevent disabling admin
        const user = db.prepare('SELECT username FROM usuarios WHERE id_usuario = ?').get(params.id) as { username: string };
        if (user.username === 'admin' && estado === 'INACTIVO') {
            return NextResponse.json({ error: 'Cannot disable admin' }, { status: 400 });
        }

        db.prepare('UPDATE usuarios SET estado = ? WHERE id_usuario = ?').run(estado, params.id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Error updating user' }, { status: 500 });
    }
}
