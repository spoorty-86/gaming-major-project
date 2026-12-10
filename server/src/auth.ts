import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'code2learn-super-secret-battle-royale-key-2026';

export interface AuthPayload {
  userId: number;
  username: string;
  role: 'student' | 'admin';
}

export interface AuthedRequest extends Request {
  user?: AuthPayload;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7);
  try {
    const decoded = verifyToken(token);
    const exists = db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(decoded.userId) as
      | { id: number; username: string; role: 'student' | 'admin' }
      | undefined;
    if (!exists) {
      res.status(401).json({ error: 'Account no longer exists' });
      return;
    }
    req.user = { userId: exists.id, username: exists.username, role: exists.role };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required' });
    return;
  }
  next();
}
