import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';

export async function GET() {
  const session = getServerSession();
  return NextResponse.json({
    authenticated: !!session,
    user: session,
  });
}
