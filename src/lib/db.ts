import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database', 'sgai.db');

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
    if (!db) {
        db = new Database(dbPath);
        db.pragma('foreign_keys = ON');
    }
    return db;
}

// ID Generation helper (mirrors the MySQL function logic)
export function generateId(prefix: string): string {
    const db = getDatabase();

    const row = db.prepare('SELECT ultimo_valor FROM secuencias WHERE tabla = ?').get(prefix) as { ultimo_valor: number } | undefined;

    let newValue: number;

    if (row) {
        newValue = row.ultimo_valor + 1;
        db.prepare('UPDATE secuencias SET ultimo_valor = ?, fecha_actualizacion = CURRENT_TIMESTAMP WHERE tabla = ?').run(newValue, prefix);
    } else {
        newValue = 1;
        db.prepare('INSERT INTO secuencias (tabla, prefijo, ultimo_valor) VALUES (?, ?, 1)').run(prefix, prefix);
    }

    return `${prefix}-${String(newValue).padStart(4, '0')}`;
}

// Generic CRUD helpers
export function findAll<T>(table: string): T[] {
    const db = getDatabase();
    return db.prepare(`SELECT * FROM ${table}`).all() as T[];
}

export function findById<T>(table: string, idColumn: string, id: string): T | undefined {
    const db = getDatabase();
    return db.prepare(`SELECT * FROM ${table} WHERE ${idColumn} = ?`).get(id) as T | undefined;
}

export function insertOne<T extends Record<string, unknown>>(table: string, data: T): T {
    const db = getDatabase();
    const columns = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);

    db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`).run(...values);

    return data;
}

export function updateOne(table: string, idColumn: string, id: string, data: Record<string, unknown>): boolean {
    const db = getDatabase();
    const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];

    const result = db.prepare(`UPDATE ${table} SET ${setClause} WHERE ${idColumn} = ?`).run(...values);

    return result.changes > 0;
}

export function deleteOne(table: string, idColumn: string, id: string): boolean {
    const db = getDatabase();
    const result = db.prepare(`DELETE FROM ${table} WHERE ${idColumn} = ?`).run(id);

    return result.changes > 0;
}
