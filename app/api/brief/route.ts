import { NextResponse } from 'next/server';
import { parseJobBrief } from '@/lib/llm';
import { getServerSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawText = body.text || body.description || '';

    if (!rawText.trim()) {
      return NextResponse.json({ error: 'Job brief description is required.' }, { status: 400 });
    }

    const session = getServerSession();
    const domain = session?.companyDomain || body.companyDomain;
    const searchSpec = await parseJobBrief(rawText, body.title, domain);

    return NextResponse.json({
      success: true,
      searchSpec,
      postedBy: session ? { empId: session.empId, companyName: session.companyName } : null,
      parsedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('API /brief error:', error);
    return NextResponse.json({ error: error.message || 'Failed to parse brief' }, { status: 500 });
  }
}
