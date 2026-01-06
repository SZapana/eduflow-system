import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDatabase, generateId } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'sgai-secret-key-development-only';
const JWT_EXPIRES_IN = '24h';

export interface User {
    id_usuario: string;
    id_persona: string | null;
    username: string;
    password_hash: string;
    id_rol: string;
    estado: string;
}

export interface TokenPayload {
    userId: string;
    username: string;
    roleId: string;
    accessLevel: number;
}

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export function generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): TokenPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as TokenPayload;
    } catch {
        return null;
    }
}

export async function authenticateUser(username: string, password: string): Promise<{ token: string; user: Omit<User, 'password_hash'> } | null> {
    const db = getDatabase();

    const user = db.prepare(`
    SELECT u.*, r.nivel_acceso 
    FROM usuarios u 
    JOIN roles r ON u.id_rol = r.id_rol 
    WHERE u.username = ? AND u.estado = 'ACTIVO'
  `).get(username) as (User & { nivel_acceso: number }) | undefined;

    if (!user) return null;

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) return null;

    const token = generateToken({
        userId: user.id_usuario,
        username: user.username,
        roleId: user.id_rol,
        accessLevel: user.nivel_acceso
    });

    const { password_hash, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
}

export async function createUser(
    username: string,
    password: string,
    roleId: string,
    personaId?: string
): Promise<User> {
    const db = getDatabase();

    const id = generateId('USU');
    const passwordHash = await hashPassword(password);

    db.prepare(`
    INSERT INTO usuarios (id_usuario, id_persona, username, password_hash, id_rol, estado)
    VALUES (?, ?, ?, ?, ?, 'ACTIVO')
  `).run(id, personaId || null, username, passwordHash, roleId);

    return {
        id_usuario: id,
        id_persona: personaId || null,
        username,
        password_hash: passwordHash,
        id_rol: roleId,
        estado: 'ACTIVO'
    };
}

// Role-based access control
export function hasAccess(requiredLevel: number, userLevel: number): boolean {
    return userLevel >= requiredLevel;
}

export const ACCESS_LEVELS = {
    ADMIN: 100,
    DIRECTOR: 90,
    DOCENTE: 80,
    SECRETARIA: 70,
    APODERADO: 50,
    ESTUDIANTE: 40
} as const;
