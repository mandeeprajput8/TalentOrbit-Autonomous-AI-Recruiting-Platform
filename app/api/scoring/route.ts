import { NextResponse } from 'next/server';
import { scoreCandidate } from '@/lib/llm';
import { Candidate, CompanySignals, JobBrief } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const candidates: Candidate[] = body.candidates || [];
    const brief: JobBrief = body.brief;
    const signals: CompanySignals = body.companySignals;

    if (!candidates.length) {
      return NextResponse.json({ error: 'No candidates provided to score.' }, { status: 400 });
    }

    // Score all candidates concurrently
    const scoredCandidates = await Promise.all(
      candidates.map(async (candidate) => {
        const evalResult = await scoreCandidate(candidate, brief, signals);
        return {
          ...candidate,
          score: evalResult.score,
          reasoning: evalResult.reasoning,
          concerns: evalResult.concerns,
          highlights: evalResult.highlights,
          stage: 'shortlist_pending' as const,
          approvalStatus: 'unreviewed' as const
        };
      })
    );

    // Sort descending by score
    scoredCandidates.sort((a, b) => (b.score || 0) - (a.score || 0));

    return NextResponse.json({
      success: true,
      candidates: scoredCandidates,
      shortlist: scoredCandidates.filter(c => (c.score || 0) >= 80).slice(0, 5),
      scoredAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('API /scoring error:', error);
    return NextResponse.json({ error: error.message || 'Scoring failed' }, { status: 500 });
  }
}
