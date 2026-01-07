
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { id_persona } = body;
        const id = params.id;

        if (!id) {
            return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
        }

        const db = getDatabase();

        // Update user
        const result = db.prepare(`
            UPDATE usuarios 
            SET id_persona = ?
            WHERE id_usuario = ?
        `).run(id_persona || null, id);

        if (result.changes === 0) {
            return NextResponse.json({ error: 'User not found or no changes made' }, { status: 404 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error updating user:', error);
        return NextResponse.json(
            { error: 'Error al actualizar usuario' },
            { status: 500 }
        );
    }
}
