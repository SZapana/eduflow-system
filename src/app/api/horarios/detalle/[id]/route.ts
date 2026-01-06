import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

// DELETE detalle horario
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();

        db.prepare('DELETE FROM detalle_horario WHERE id_detalle_horario = ?').run(params.id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting detalle:', error);
        return NextResponse.json(
            { error: 'Error al eliminar detalle' },
            { status: 500 }
        );
    }
}
