import { NextResponse } from 'next/server';
import { getInitialCandidates } from '@/lib/store';

/**
 * Native Follow-up Cron Endpoint
 * Runs periodically (every 6h via Vercel Cron) to check contacted candidates
 * whose 72h followUpDueAt has elapsed without a reply.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = Date.now();
  const candidates = getInitialCandidates();
  const dueForFollowUp = candidates.filter((c) => {
    if (c.stage !== 'contacted' || !c.outreachMessage?.followUpDueAt) return false;
    return new Date(c.outreachMessage.followUpDueAt).getTime() <= now;
  });

  return NextResponse.json({
    success: true,
    checkedAt: new Date().toISOString(),
    dueCount: dueForFollowUp.length,
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== 'false',
    dispatchedTo: process.env.DEMO_TEST_INBOX || 'recruiting-demo@talentorbit.ai',
  });
}
