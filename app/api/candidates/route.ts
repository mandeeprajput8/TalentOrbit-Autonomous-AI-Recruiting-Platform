import { NextResponse } from 'next/server';
import { getInitialCandidates } from '@/lib/store';
import { Candidate } from '@/lib/types';

// In-memory runtime candidate store for demo mode
let runtimeCandidates: Candidate[] = getInitialCandidates();

export async function GET() {
  return NextResponse.json({
    success: true,
    candidates: runtimeCandidates,
    count: runtimeCandidates.length
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.reset) {
      runtimeCandidates = getInitialCandidates();
      return NextResponse.json({ success: true, candidates: runtimeCandidates });
    }

    if (Array.isArray(body.candidates)) {
      runtimeCandidates = body.candidates;
      return NextResponse.json({ success: true, count: runtimeCandidates.length });
    }

    if (body.candidate) {
      runtimeCandidates.unshift(body.candidate);
      return NextResponse.json({ success: true, candidate: body.candidate });
    }

    return NextResponse.json({ error: 'Invalid candidate payload' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { candidateId, status, rejectionReason } = body;

    const cand = runtimeCandidates.find(c => c.id === candidateId);
    if (!cand) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    if (status === 'approved') {
      cand.approvalStatus = 'approved';
      cand.stage = 'approved';
    } else if (status === 'rejected') {
      cand.approvalStatus = 'rejected';
      cand.stage = 'rejected';
      cand.rejectionReason = rejectionReason || 'Not the right fit for this opening.';
    }

    return NextResponse.json({ success: true, candidate: cand });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
