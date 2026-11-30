import { NextResponse } from 'next/server';
import { loginHR } from '@/lib/db';
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { companyDomain, empId, password } = body;

    if (!companyDomain || !empId || !password) {
      return NextResponse.json(
        { error: 'Company domain, Employee ID, and password are required.' },
        { status: 400 }
      );
    }

    const result = await loginHR(companyDomain, empId, password);
    if (result.error || !result.session) {
      return NextResponse.json(
        { error: result.error || 'Invalid credentials.', dbMode: result.dbMode },
        { status: 401 }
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
    return NextResponse.json({ error: err.message || 'Login failed' }, { status: 500 });
  }
}
