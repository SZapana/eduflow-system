import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
    const db = getDatabase();
    const roles = db.prepare('SELECT * FROM roles ORDER BY nivel_acceso DESC').all();
    return NextResponse.json(roles);
}
