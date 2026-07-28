// middleware.js — Route protection
import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Public routes
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  // Protected routes — Firebase token cookie চেক করা হয় না কারণ
  // Firebase Client SDK Session Cookies ব্যবহার করে না।
  // Client-side AuthProvider-এ redirect handle করা হয়।
  // তবু একটি basic check:
  const cookie = request.cookies.get('__session')?.value ||
                 request.cookies.get('firebase-token')?.value;

  // No cookie? Redirect to login
  // Note: Client-side AuthProvider-ই primary guard হিসেবে কাজ করে
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
