import { NextResponse } from 'next/server';
import { registerHR } from '@/lib/db';
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { companyName, email, password, empId, fullName, gender } = body;

    if (!companyName || !email || !password) {
      return NextResponse.json(
        { error: 'Company name, work email, and password are required.' },
        { status: 400 }
      );
    }

    const result = await registerHR({ companyName, email, password, empId, fullName, gender });
    if (result.error || !result.session) {
      return NextResponse.json(
        { error: result.error || 'Registration failed.', dbMode: result.dbMode },
        { status: 400 }
      );
    }

    const token = signSession(result.session);
    const res = NextResponse.json({
      success: true,
      user: result.session,
      dbMode: result.dbMode,
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 500 });
  }
}

