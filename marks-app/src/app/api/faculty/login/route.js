import { NextResponse } from 'next/server';
import { SignJWT } from 'jose';

const FACULTY_PASSWORD = process.env.FACULTY_PASSWORD || 'faculty123';
const JWT_SECRET = process.env.JWT_SECRET || 'srms_super_secret_jwt_key_2024';

export async function POST(request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
    }

    if (password !== FACULTY_PASSWORD) {
      return NextResponse.json({ error: 'Invalid password. Access denied.' }, { status: 401 });
    }

    // Create JWT token
    const secret = new TextEncoder().encode(JWT_SECRET);
    const token = await new SignJWT({ role: 'faculty' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('8h')
      .sign(secret);

    const response = NextResponse.json({ success: true, message: 'Login successful.' });
    response.cookies.set('faculty_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 8, // 8 hours
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Server error during login.' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out.' });
  response.cookies.delete('faculty_token');
  return response;
}
