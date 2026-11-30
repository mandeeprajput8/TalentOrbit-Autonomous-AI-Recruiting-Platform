import { NextResponse } from 'next/server';
import { INITIAL_METRICS } from '@/lib/store';
import { dispatchWeeklyDigest } from '@/lib/automation';

/**
 * Native Weekly Pipeline Summary Cron Endpoint
 * Runs Mondays at 9:00 AM via Vercel Cron.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await dispatchWeeklyDigest(INITIAL_METRICS);

  return NextResponse.json({
    success: true,
    metrics: INITIAL_METRICS,
    notifications: result,
    generatedAt: new Date().toISOString(),
  });
}
