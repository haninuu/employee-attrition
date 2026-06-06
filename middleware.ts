import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from './lib/auth-edge';

// Add paths that require authentication
const protectedRoutes = [
  '/dashboard',
  '/employees',
  '/prediction',
  '/bulk-prediction',
  '/analytics',
  '/reports',
];

// Add routes that only admins and HR managers can edit/modify
const editorRoutes = [
  '/prediction',
  '/bulk-prediction',
];

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const path = req.nextUrl.pathname;

  // 1. Check if the path is a protected page route
  const isProtectedPage = protectedRoutes.some((route) => 
    path.startsWith(route)
  );

  // 2. Check if it's an API route (except auth)
  const isApiRoute = path.startsWith('/api/') && !path.startsWith('/api/auth/');

  if (isProtectedPage || isApiRoute) {
    if (!token) {
      if (isApiRoute) {
        return NextResponse.json({ error: 'Unauthorized. Token missing.' }, { status: 401 });
      }
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(loginUrl);
    }

    const decoded = await verifyTokenEdge(token);
    if (!decoded) {
      if (isApiRoute) {
        return NextResponse.json({ error: 'Unauthorized. Invalid token.' }, { status: 401 });
      }
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('token');
      return response;
    }

    // Role Based Access Control
    const isEditorPage = editorRoutes.some((route) => path.startsWith(route));
    if (isEditorPage && decoded.role === 'VIEWER') {
      return NextResponse.redirect(new URL('/dashboard?error=Forbidden', req.url));
    }

    // Pass role and email in headers for API routes
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-user-id', decoded.userId);
    requestHeaders.set('x-user-email', decoded.email);
    requestHeaders.set('x-user-role', decoded.role);
    requestHeaders.set('x-user-name', decoded.fullName);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Prevent logged in users from visiting login page
  if (path === '/login' && token) {
    const decoded = await verifyTokenEdge(token);
    if (decoded) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/employees/:path*',
    '/prediction/:path*',
    '/bulk-prediction/:path*',
    '/analytics/:path*',
    '/reports/:path*',
    '/api/:path*',
    '/login',
  ],
};
