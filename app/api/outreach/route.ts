import { NextResponse } from 'next/server';
import { generateOutreach } from '@/lib/llm';
import { scheduleFollowUp, sendSlackNotification } from '@/lib/automation';
import { Candidate, CompanySignals, JobBrief } from '@/lib/types';
import { INITIAL_BRIEF, INITIAL_SIGNALS } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const candidate: Candidate = body.candidate;
    const brief: JobBrief = body.brief || INITIAL_BRIEF;
    const signals: CompanySignals = body.companySignals || INITIAL_SIGNALS;

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate required for outreach generation' }, { status: 400 });
    }

    let draft = await generateOutreach(candidate, brief, signals);

    // Check if user requested dispatch
    if (body.dispatch) {
      const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
      const targetInbox = isDemoMode
        ? (process.env.DEMO_TEST_INBOX || 'recruiting-demo@talentorbit.ai')
        : (candidate.email || 'recruiting-demo@talentorbit.ai');

      draft.status = 'sent';
      draft.sentAt = new Date().toISOString();
      draft.demoTestInbox = targetInbox;
      draft = scheduleFollowUp(draft, 72);

      // Notify Slack if configured
      await sendSlackNotification(
        `✉️ Outreach sent to *${candidate.name}* (${isDemoMode ? `Demo Inbox: ${targetInbox}` : targetInbox}). 72h follow-up scheduled.`
      );

      return NextResponse.json({
        success: true,
        outreach: draft,
        dispatched: true,
        demoMode: isDemoMode,
        notice: isDemoMode ? `Safe Demo Mode: Sent to simulated inbox ${targetInbox}` : `Sent to candidate.`
      });
    }

    return NextResponse.json({
      success: true,
      outreach: draft,
      dispatched: false
    });
  } catch (error: any) {
    console.error('API /outreach error:', error);
    return NextResponse.json({ error: error.message || 'Outreach generation failed' }, { status: 500 });
  }
}
