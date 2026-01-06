import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
    try {
        const dbPath = path.join(process.cwd(), 'database', 'sgai.db');

        // Read file
        const fileBuffer = fs.readFileSync(dbPath);

        // Return as download
        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': 'application/x-sqlite3',
                'Content-Disposition': 'attachment; filename="sgai_backup.db"'
            }
        });
    } catch (error) {
        console.error('Backup error:', error);
        return NextResponse.json({ error: 'Error generating backup' }, { status: 500 });
    }
}
