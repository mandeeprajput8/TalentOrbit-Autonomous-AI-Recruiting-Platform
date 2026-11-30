import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { listHRBriefs, saveBriefToDb, updateBriefCandidatesInDb, deleteHRBrief } from '@/lib/db';

export async function GET() {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, briefs: [] }, { status: 401 });
  }

  const briefs = await listHRBriefs(session);
  return NextResponse.json({ authenticated: true, briefs });
}

export async function POST(request: Request) {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { brief, candidates, briefId } = body;

    if (brief) {
      await saveBriefToDb({
        id: brief.id,
        session,
        roleTitle: brief.title || brief.searchSpec?.roleTitle || 'Role',
        description: brief.description || '',
        searchSpec: brief.searchSpec || {},
        candidates: Array.isArray(candidates) ? candidates : undefined,
      });
    } else if (briefId && Array.isArray(candidates)) {
      await updateBriefCandidatesInDb({
        briefId,
        session,
        candidates,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save brief history' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let briefId = searchParams.get('briefId');
    if (!briefId) {
      const body = await request.json().catch(() => ({}));
      briefId = body.briefId;
    }

    if (!briefId) {
      return NextResponse.json({ error: 'briefId is required.' }, { status: 400 });
    }

    const deleted = await deleteHRBrief(briefId, session);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete job brief' }, { status: 500 });
  }
}
