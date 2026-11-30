import { NextResponse } from 'next/server';
import { INITIAL_METRICS } from '@/lib/store';

export async function GET() {
  return NextResponse.json(INITIAL_METRICS);
}
