import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-key-change-in-production'
);

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  fullName: string;
}

/**
 * Edge-compatible JWT verification using the `jose` library.
 * This function is safe to use in Next.js Middleware (Edge Runtime).
 */
export async function verifyTokenEdge(token: string): Promise<JWTPayload | null> {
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
