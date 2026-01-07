
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const db = getDatabase();

        // Find student ID linked to the user's person
        const result = db.prepare(`
            SELECT e.id_estudiante, e.codigo_estudiante 
            FROM usuarios u
            JOIN estudiantes e ON u.id_persona = e.id_persona
            WHERE u.id_usuario = ?
        `).get(userId) as { id_estudiante: string; codigo_estudiante: string } | undefined;

        if (!result) {
            return NextResponse.json({ error: 'Student profile not found for this user' }, { status: 404 });
        }

        return NextResponse.json(result);

    } catch (error) {
        console.error('Error fetching student profile:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
