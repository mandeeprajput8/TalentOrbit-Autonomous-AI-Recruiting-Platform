'use client';

import React, { useEffect, useState } from 'react';
import {
  FileText,
  Sparkles,
  ArrowRight,
  Building2,
  Briefcase,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SearchSpec } from '@/lib/types';
import { saveBrief, clearSavedCandidates } from '@/lib/storage';
import Link from 'next/link';

const SAMPLE_BRIEFS = [
  {
    label: 'Staff Eng @ Linear',
    roleTitle: 'Staff Software Engineer',
    companyName: 'Linear',
    companyDomain: 'linear.app',
    description:
      "We're hiring a Staff Software Engineer at Linear to scale our real-time sync engine and distributed Postgres infrastructure. Looking for 6+ years building low-latency TypeScript/Node.js or Go backends from high-bar teams like Stripe, Vercel, or Figma. Remote US/EU.",
  },
  {
    label: 'Head of Growth @ Vercel',
    roleTitle: 'Head of Growth',
    companyName: 'Vercel',
    companyDomain: 'vercel.com',
    description:
      'Looking for a Head of Growth to own developer-led acquisition, self-serve funnel conversion, and enterprise pipeline velocity. Must have scaled B2D / SaaS PLG motion from $10M to $50M+ ARR at companies like Retool, Supabase, or PostHog. Hybrid SF or Remote US.',
  },
  {
    label: 'ML Engineer @ Scale',
    roleTitle: 'Machine Learning Engineer',
    companyName: 'Scale AI',
    companyDomain: 'scale.com',
    description:
      'Seeking a Senior Machine Learning Engineer to build RLHF evaluation pipelines, synthetic data generation systems, and high-throughput PyTorch inference clusters. Strong Python, CUDA/distributed training, and LLM eval background required. San Francisco.',
  },
  {
    label: 'Product Designer @ Figma',
    roleTitle: 'Product Designer',
    companyName: 'Figma',
    companyDomain: 'figma.com',
    description:
      'Hiring a Senior Product Designer to lead multiplayer canvas workflows, AI-assisted design tooling, and design system primitives. Portfolio demonstrating craft in complex developer or creative tools is essential. Hybrid SF / NYC.',
  },
  {
    label: 'Solutions Architect @ Supabase',
    roleTitle: 'Solutions Architect',
    companyName: 'Supabase',
    companyDomain: 'supabase.com',
    description:
      'Join Supabase as a Solutions Architect partnering with fast-scaling startups on Postgres performance tuning, Row Level Security, pgvector RAG architectures, and Edge Functions. Remote global, strong SQL and TypeScript fluency.',
  },
];

export default function BriefIntakePage() {
  const router = useRouter();
  const [sampleIndex, setSampleIndex] = useState(0);
  const [roleTitle, setRoleTitle] = useState(SAMPLE_BRIEFS[0].roleTitle);
  const [companyName, setCompanyName] = useState(SAMPLE_BRIEFS[0].companyName);
  const [companyDomain, setCompanyDomain] = useState(SAMPLE_BRIEFS[0].companyDomain);
  const [description, setDescription] = useState(SAMPLE_BRIEFS[0].description);

  const [isLoading, setIsLoading] = useState(false);
  const [parsedSpec, setParsedSpec] = useState<SearchSpec | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [hrUser, setHrUser] = useState<{ empId: string; companyName: string; companyDomain: string; fullName: string } | null>(null);
  const [historyBriefs, setHistoryBriefs] = useState<any[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.user) {
          setHrUser(d.user);
          setCompanyName(d.user.companyName);
          setCompanyDomain(d.user.companyDomain);
          return fetch('/api/briefs/history').then((hr) => hr.json());
        }
        return null;
      })
      .then((hist) => {
        if (hist?.briefs) setHistoryBriefs(hist.briefs);
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const applySample = (idx: number) => {
    const sample = SAMPLE_BRIEFS[idx];
    setSampleIndex(idx);
    setRoleTitle(sample.roleTitle);
    setCompanyName(sample.companyName);
    setCompanyDomain(sample.companyDomain);
    setDescription(sample.description);
    setParsedSpec(null);
  };

  const handlePrefillSample = () => {
    applySample((sampleIndex + 1) % SAMPLE_BRIEFS.length);
  };

  const handleDeleteBrief = async (briefId: string) => {
    try {
      const res = await fetch(`/api/briefs/history?briefId=${encodeURIComponent(briefId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setHistoryBriefs((prev) => prev.filter((b) => b.id !== briefId));
        clearSavedCandidates(briefId);
        if (expandedHistoryId === briefId) setExpandedHistoryId(null);
      }
    } catch (err) {
      console.error('Failed to delete brief:', err);
    }
  };

  const handleParseBrief = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, title: roleTitle, companyName, companyDomain }),
      });

      const data = await response.json();
      if (data.success && data.searchSpec) {
        setParsedSpec(data.searchSpec);
      }
    } catch (e) {
      console.error('Failed to parse brief:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunchPipeline = async () => {
    const newBrief = {
      id: `brief-${Date.now()}`,
      title: roleTitle,
      companyName,
      companyDomain,
      department: 'Engineering',
      description,
      searchSpec: parsedSpec || {
        roleTitle,
        seniorityLevels: ['Senior', 'Staff'],
        targetSkills: ['Next.js', 'TypeScript', 'Python', 'LLM Orchestration'],
        locations: ['San Francisco, CA', 'Remote'],
        targetCompanies: ['Scale AI', 'Stripe', 'Vercel'],
        excludedCompanies: ['Staffing agencies'],
        minYearsExperience: 5,
        salaryRange: '$180k - $240k + equity',
        workArrangement: 'remote' as const,
        companyDomain,
      },
      status: 'sourcing' as const,
      createdAt: new Date().toISOString(),
    };
    saveBrief(newBrief);
    await fetch('/api/briefs/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief: newBrief }),
    }).catch(() => {});
    router.push('/demo?run=1');
  };

  if (authChecked && !hrUser) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] py-20 px-4 max-w-xl mx-auto text-center">
        <div className="rounded-[14px] border border-[#E5EAF0] bg-white p-8 space-y-4 shadow-sm">
          <div className="h-12 w-12 rounded-[12px] bg-[#101D32] text-[#C6F36B] flex items-center justify-center mx-auto">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold text-[#172337]">Company HR Login Required</h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Only registered company HR mediators can post job briefs and view saved hiring history. Sign in or register your company to continue.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs transition-colors"
          >
            <span>Go to HR Login / Register</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#C6F36B]" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-[#101D32] border border-[#E5EAF0] mb-2.5">
            <Sparkles className="h-3.5 w-3.5 text-[#269B69]" />
            STAGE 01 • RECRUITMENT MISSION INTAKE
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#172337] tracking-tight">
            Submit Job Brief &amp; Generate Search Spec
          </h1>
          <p className="text-[#64748B] text-sm max-w-xl mt-1">
            Drop in conversational requirements or a raw job spec. Gemini converts it into structured search criteria for the Crustdata sourcing agent.
          </p>
        </div>

        {hrUser && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-[#101D32] text-white text-xs font-mono self-start sm:self-auto">
            <Building2 className="h-3.5 w-3.5 text-[#C6F36B]" />
            <span>
              <strong className="text-[#C6F36B]">{hrUser.empId}</strong> @ {hrUser.companyName} ({hrUser.companyDomain})
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form: Founder Brief Input */}
        <div className="lg:col-span-7 rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-3">
            <h2 className="text-xs font-semibold text-[#172337] uppercase tracking-wider flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#101D32]" />
              Founder Brief Inputs
            </h2>
            <button
              onClick={handlePrefillSample}
              className="text-xs font-medium text-[#101D32] hover:text-[#172944] flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Next Sample
            </button>
          </div>

          {/* Quick Unique Demo Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#94A3B8] mr-1">Demo Briefs:</span>
            {SAMPLE_BRIEFS.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => applySample(idx)}
                className={`px-2.5 py-1 rounded-[8px] text-[11px] font-medium border transition-colors ${
                  sampleIndex === idx
                    ? 'bg-[#101D32] border-[#101D32] text-[#C6F36B]'
                    : 'bg-[#F5F7FA] border-[#E5EAF0] text-[#64748B] hover:text-[#172337] hover:border-[#CBD5E1]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-[#64748B] uppercase">Role Title</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#64748B] uppercase">Company Domain</label>
              <input
                type="text"
                value={companyDomain}
                onChange={(e) => setCompanyDomain(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#64748B] uppercase">Conversational Brief or Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              className="w-full mt-1 p-3 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] leading-relaxed"
              placeholder="Paste raw job description, founder notes, or desired tech stack..."
            />
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-[#E5EAF0]">
            <span className="text-[11px] text-[#64748B] font-mono">
              Safe Demo Mode: Enabled
            </span>
            <button
              onClick={handleParseBrief}
              disabled={isLoading}
              className="px-5 py-2.5 rounded-[10px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C6F36B]" />
              <span>{isLoading ? 'Converting Spec...' : 'Extract Search Spec'}</span>
            </button>
          </div>
        </div>

        {/* Right Output: Extracted Search Spec */}
        <div className="lg:col-span-5 rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-3">
            <h2 className="text-xs font-semibold text-[#172337] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#101D32]" />
              Machine-Executable Spec
            </h2>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#269B69]/10 text-[#269B69]">
              READY FOR SOURCING
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0]">
              <div className="text-[10px] font-semibold text-[#94A3B8] uppercase">Role Title &amp; Seniority</div>
              <div className="text-[#172337] font-semibold mt-0.5">
                {parsedSpec ? `${parsedSpec.roleTitle} (${parsedSpec.seniorityLevels.join(', ')})` : `${roleTitle} (Founding, Staff, Lead)`}
              </div>
            </div>

            <div className="p-3 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0]">
              <div className="text-[10px] font-semibold text-[#94A3B8] uppercase">Core Skills Required</div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {(parsedSpec?.targetSkills || ['Next.js', 'TypeScript', 'Python', 'LLM Orchestration', 'LangGraph', 'Vector DBs']).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-white border border-[#E5EAF0] text-[#101D32] font-medium text-[11px]">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0]">
              <div className="text-[10px] font-semibold text-[#94A3B8] uppercase">Target Company Pedigree</div>
              <div className="text-[#172337] font-medium mt-0.5">
                {parsedSpec?.targetCompanies?.join(', ') || 'Scale AI, Stripe, Palantir, Vercel, Ramp'}
              </div>
            </div>

            <div className="p-3 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0]">
              <div className="text-[10px] font-semibold text-[#94A3B8] uppercase">Estimated Compensation</div>
              <div className="text-[#269B69] font-semibold tabular-nums mt-0.5">
                {parsedSpec?.salaryRange || '$180k - $240k + 0.75%-1.5% Equity'}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5EAF0]">
            <button
              onClick={handleLaunchPipeline}
              className="w-full py-3 rounded-[10px] bg-[#C6F36B] hover:bg-[#B4E65B] text-[#101D32] font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Play className="h-3.5 w-3.5 fill-[#101D32]" />
              <span>Launch Autonomous Sourcing Agent</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* HR Job Description History & Saved Results */}
      {hrUser && (
        <div className="mt-8 rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-3">
            <div>
              <h2 className="text-base font-semibold text-[#172337] flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#101D32]" />
                My Posted Job Descriptions ({historyBriefs.length})
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                History for <strong className="text-[#172337]">{hrUser.empId}</strong> @ <strong className="text-[#172337]">{hrUser.companyName}</strong> — view past JDs and which candidates were accepted or rejected.
              </p>
            </div>
          </div>

          {historyBriefs.length === 0 ? (
            <div className="p-6 text-center rounded-[10px] border border-dashed border-[#E5EAF0] text-xs text-[#94A3B8] font-mono">
              No saved job descriptions yet. Launch a brief above to save it to your HR history.
            </div>
          ) : (
            <div className="space-y-3">
              {historyBriefs.map((hb) => {
                const cands = Array.isArray(hb.candidates) ? hb.candidates : [];
                const accepted = cands.filter((c: any) => c.approvalStatus === 'approved');
                const rejected = cands.filter((c: any) => c.approvalStatus === 'rejected');
                const isOpen = expandedHistoryId === hb.id;

                return (
                  <div key={hb.id} className="rounded-[12px] border border-[#E5EAF0] bg-[#F5F7FA] overflow-hidden">
                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-[15px] font-semibold text-[#172337]">
                          {hb.title} <span className="text-xs font-normal text-[#64748B]">@ {hb.companyName}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs tabular-nums">
                          <span className="text-[#64748B]">Sourced: <strong className="text-[#172337]">{cands.length}</strong></span>
                          <span className="text-[#269B69]">Accepted: <strong>{accepted.length}</strong></span>
                          <span className="text-[#DC6262]">Rejected: <strong>{rejected.length}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedHistoryId(isOpen ? null : hb.id)}
                          className="px-3 py-1.5 rounded-[8px] bg-white hover:bg-slate-50 text-[#172337] border border-[#E5EAF0] text-xs font-medium transition-colors"
                        >
                          {isOpen ? 'Hide Decisions' : 'View Results'}
                        </button>
                        <Link
                          href={`/demo?briefId=${encodeURIComponent(hb.id)}`}
                          className="px-3 py-1.5 rounded-[8px] bg-[#101D32] hover:bg-[#172944] text-white text-xs font-semibold transition-colors"
                        >
                          Open Pipeline →
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteBrief(hb.id)}
                          className="p-1.5 rounded-[8px] bg-white hover:bg-[#DC6262]/10 text-[#64748B] hover:text-[#DC6262] border border-[#E5EAF0] hover:border-[#DC6262]/40 transition-colors"
                          title="Delete job description"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-[#E5EAF0] p-4 bg-white space-y-2.5 text-xs">
                        <p className="text-[#64748B] text-xs mb-2">{hb.description}</p>
                        {cands.length === 0 ? (
                          <div className="text-[#94A3B8] font-mono text-xs">No candidates sourced for this JD yet.</div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {cands.map((c: any) => (
                              <div key={c.id} className="p-2.5 rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#172337] truncate">{c.name}</div>
                                  <div className="text-[11px] text-[#64748B] truncate">{c.currentTitle} @ {c.currentCompany}</div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="text-[11px] font-mono font-semibold tabular-nums text-[#101D32]">{c.score || 85}/100</span>
                                  <span
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                      c.approvalStatus === 'approved'
                                        ? 'bg-[#269B69]/15 text-[#269B69]'
                                        : c.approvalStatus === 'rejected'
                                          ? 'bg-[#DC6262]/15 text-[#DC6262]'
                                          : 'bg-white text-[#64748B] border border-[#E5EAF0]'
                                    }`}
                                  >
                                    {c.approvalStatus === 'approved' ? 'ACCEPTED' : c.approvalStatus === 'rejected' ? 'REJECTED' : 'PENDING'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
