import { NextResponse } from 'next/server';
import { CrustdataClient } from '@/lib/crustdata';
import { SearchSpec } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const spec: SearchSpec = body.searchSpec || body;
    const client = new CrustdataClient();

    // 1. Search candidates via Crustdata
    const candidates = await client.searchPeople(spec, 10);

    // 2. Enrich company signals for context
    const companyDomain = spec.companyDomain || body.companyDomain || 'retool.com';
    const companySignals = await client.enrichCompany(companyDomain);

    return NextResponse.json({
      success: true,
      candidates,
      companySignals,
      totalCount: candidates.length,
      sourcedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('API /sourcing error:', error);
    return NextResponse.json({ error: error.message || 'Failed to source candidates' }, { status: 500 });
  }
}
