import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from './prisma';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-key-change-in-production'
);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  fullName: string;
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1d')
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string,
      fullName: payload.fullName as string,
    };
  } catch {
    return null;
  }
}

export async function getUserFromRequest(req: Request): Promise<{ id: string; email: string; role: string; fullName: string } | null> {
  try {
    let token = '';
    
    // 1. Try from authorization header
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
    
    // 2. Try from cookie
    if (!token) {
      const cookieHeader = req.headers.get('cookie') || '';
      const tokenCookie = cookieHeader
        .split(';')
        .find((c) => c.trim().startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1].trim();
      }
    }

    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload) return null;

    return payload;
  } catch (error) {
    return null;
  }
}
