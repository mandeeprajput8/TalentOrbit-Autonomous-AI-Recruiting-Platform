import { NextResponse } from 'next/server';
import { notifyApprovalGate } from '@/lib/automation';
import { INITIAL_BRIEF, getInitialCandidates } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, candidateId, reviewer, notify } = body;

    if (notify) {
      const result = await notifyApprovalGate(
        body.brief || INITIAL_BRIEF,
        body.shortlist || getInitialCandidates()
      );
      return NextResponse.json({
        success: true,
        notified: true,
        ...result,
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      success: true,
      action: action || 'approve',
      candidateId: candidateId || 'all',
      reviewedBy: reviewer || 'Slack/Telegram Integration',
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
