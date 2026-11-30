'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  RotateCcw, 
  Sparkles, 
  ShieldCheck, 
  Briefcase, 
  Search, 
  BrainCircuit, 
  UserCheck, 
  Send, 
  Clock,
  CheckCircle2,
  Terminal,
  ExternalLink,
  ChevronRight,
  Flame
} from 'lucide-react';
import { AgentFlowDiagram, AgentNodeState } from '@/components/animations/AgentFlowDiagram';
import { CandidateShortlist } from '@/components/dashboard/CandidateShortlist';
import { OutreachDrawer } from '@/components/dashboard/OutreachDrawer';
import { loadSavedBrief, loadSavedCandidates, saveBrief, saveCandidates, clearSavedCandidates } from '@/lib/storage';
import { ActivityLog, Candidate, CompanySignals, JobBrief, OutreachDraft } from '@/lib/types';
import { 
  INITIAL_BRIEF, 
  INITIAL_SIGNALS, 
  getInitialCandidates, 
  INITIAL_ACTIVITY_LOGS,
  GUEST_DUMMY_BRIEF,
  getGuestDummyCandidates,
} from '@/lib/store';
import Link from 'next/link';

export default function DemoPage() {
  const [brief, setBrief] = useState<JobBrief>(GUEST_DUMMY_BRIEF);
  const [candidates, setCandidates] = useState<Candidate[]>(getGuestDummyCandidates());
  const [logs, setLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [activeStep, setActiveStep] = useState<number>(3); // At human gate by default
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const initialAgents: AgentNodeState[] = [
    { id: 'brief', name: 'Brief Parser', role: 'Spec Extraction', status: 'done', icon: Briefcase, metric: '100% Parsed' },
    { id: 'sourcing', name: 'Sourcing Agent', role: 'Crustdata API', status: 'done', icon: Search, metric: '112 Sourced' },
    { id: 'scoring', name: 'Scoring Agent', role: 'LLM Evaluator', status: 'done', icon: BrainCircuit, metric: '5 Shortlisted' },
    { id: 'approval', name: 'Human Gate', role: 'Founder Judgment', status: 'waiting_approval', icon: UserCheck, metric: 'Action Needed' },
    { id: 'outreach', name: 'Outreach Agent', role: 'Engineer Drafter', status: 'idle', icon: Send, metric: 'Queued' },
    { id: 'followup', name: 'Follow-up Node', role: '72h Cron Monitor', status: 'idle', icon: Clock, metric: 'Standing By' }
  ];

  const [agents, setAgents] = useState<AgentNodeState[]>(initialAgents);

  const syncPipelineFromCandidates = (list: Candidate[]) => {
    const pendingCount = list.filter(c => c.approvalStatus === 'unreviewed').length;
    const approvedCount = list.filter(c => c.approvalStatus === 'approved').length;
    const contactedCount = list.filter(c => c.stage === 'contacted' || c.outreachMessage?.status === 'sent').length;

    if (pendingCount === 0 && list.length > 0) {
      if (contactedCount > 0) {
        setActiveStep(5);
        setAgents(prev => prev.map(a =>
          a.id === 'brief' ? { ...a, status: 'done', metric: 'Parsed' } :
          a.id === 'sourcing' ? { ...a, status: 'done', metric: `${list.length} Sourced` } :
          a.id === 'scoring' ? { ...a, status: 'done', metric: `${list.length} Ranked` } :
          a.id === 'approval' ? { ...a, status: 'done', metric: `Approved (${approvedCount})` } :
          a.id === 'outreach' ? { ...a, status: 'done', metric: `Sent (${contactedCount})` } :
          a.id === 'followup' ? { ...a, status: 'working', metric: 'Active (72h)' } : a
        ));
      } else {
        setActiveStep(4);
        setAgents(prev => prev.map(a =>
          a.id === 'brief' ? { ...a, status: 'done', metric: 'Parsed' } :
          a.id === 'sourcing' ? { ...a, status: 'done', metric: `${list.length} Sourced` } :
          a.id === 'scoring' ? { ...a, status: 'done', metric: `${list.length} Ranked` } :
          a.id === 'approval' ? { ...a, status: 'done', metric: `Approved (${approvedCount})` } :
          a.id === 'outreach' ? { ...a, status: 'working', metric: `Ready (${approvedCount})` } : a
        ));
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [isGuest, setIsGuest] = useState<boolean>(true);

  const syncCandidatesToServer = (briefId: string, list: Candidate[], activeBrief?: JobBrief) => {
    saveCandidates(briefId, list);
    fetch('/api/briefs/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ briefId, brief: activeBrief, candidates: list }),
    }).catch(() => {});
  };

  // Check HR auth first: Guests see dummy JD + dummy candidates (John Doe, etc.); HRs see live Crustdata + saved JD history
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const init = async () => {
      try {
        const authRes = await fetch('/api/auth/me');
        const authData = await authRes.json();
        if (cancelled) return;

        if (!authData.authenticated) {
          setIsGuest(true);
          setBrief(GUEST_DUMMY_BRIEF);
          setCandidates(getGuestDummyCandidates());
          setActiveStep(3);
          return;
        }

        setIsGuest(false);
        const params = new URLSearchParams(window.location.search);
        const targetBriefId = params.get('briefId');
        const forceRun = params.get('run') === '1';

        if (targetBriefId) {
          const histRes = await fetch('/api/briefs/history');
          const histData = await histRes.json();
          const match = (histData.briefs || []).find((b: any) => b.id === targetBriefId);
          if (match) {
            setBrief(match);
            saveBrief(match);
            if (Array.isArray(match.candidates) && match.candidates.length > 0) {
              setCandidates(match.candidates);
              saveCandidates(match.id, match.candidates);
              syncPipelineFromCandidates(match.candidates);
              return;
            }
          }
        }

        const savedBrief = loadSavedBrief() || {
          ...INITIAL_BRIEF,
          companyName: authData.user.companyName,
          companyDomain: authData.user.companyDomain,
        };
        setBrief(savedBrief);

        const savedCandidates = loadSavedCandidates(savedBrief.id);
        if (savedCandidates && savedCandidates.length > 0 && !forceRun) {
          setCandidates(savedCandidates);
          syncPipelineFromCandidates(savedCandidates);
          return;
        }

        runPipeline(savedBrief, false);
      } catch {
        setIsGuest(true);
        setBrief(GUEST_DUMMY_BRIEF);
        setCandidates(getGuestDummyCandidates());
      }
    };

    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run full live pipeline (Guests get dummy simulation; HRs get live Crustdata + Gemini)
  const handleRunSimulation = () => runPipeline(brief, isGuest);

  const runPipeline = async (activeBrief: JobBrief, guestMode = isGuest) => {
    setIsRunning(true);
    setLogs([]);
    setActiveStep(0);

    // Reset agents to idle
    setAgents(initialAgents.map(a => ({ ...a, status: 'idle' })));

    // Step 0: Brief Intake
    setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, status: 'working' } : a));
    addLog('brief_parser', 'Starting autonomous intake for: ' + activeBrief.title, 'Analyzing technical requirements and target company profile.', 'info');
    await delay(500);
    setAgents(prev => prev.map((a, i) => i === 0 ? { ...a, status: 'done', metric: 'Parsed' } : a));
    addLog('brief_parser', 'Job brief converted into machine-executable search specification', `Role: ${activeBrief.searchSpec.roleTitle} • Skills: ${activeBrief.searchSpec.targetSkills.slice(0, 4).join(', ')}`, 'success');

    // Step 1: Live Crustdata Sourcing
    setActiveStep(1);
    setAgents(prev => prev.map((a, i) => i === 1 ? { ...a, status: 'working' } : a));
    addLog('sourcing_agent', 'Querying Crustdata API real-time people search (/person/search)', `Filtering for "${activeBrief.searchSpec.roleTitle}" + enriching ${activeBrief.companyDomain}...`, 'info');

    let sourcedCandidates = guestMode ? getGuestDummyCandidates() : getInitialCandidates();
    let companySignals = INITIAL_SIGNALS;
    if (!guestMode) {
      try {
        const srcRes = await fetch('/api/sourcing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ searchSpec: activeBrief.searchSpec, companyDomain: activeBrief.companyDomain }),
        });
        const srcData = await srcRes.json();
        if (srcData.success && Array.isArray(srcData.candidates) && srcData.candidates.length > 0) {
          sourcedCandidates = srcData.candidates;
        }
        if (srcData.companySignals) {
          companySignals = srcData.companySignals;
        }
      } catch (err) {
        console.warn('Live sourcing fallback used:', err);
      }
    } else {
      await delay(700);
    }

    setAgents(prev => prev.map((a, i) => i === 1 ? { ...a, status: 'done', metric: `${sourcedCandidates.length} Sourced` } : a));
    addLog('sourcing_agent', `${guestMode ? 'Demo dataset' : 'Crustdata'} returned ${sourcedCandidates.length} profiles + ${activeBrief.companyName} signals`, guestMode ? 'Guest preview using generic sample resumes.' : `Company headcount: ${companySignals.headcount} • ${companySignals.recentFundingRound}`, 'success');

    // Step 2: Live Gemini Scoring & Deduplication
    setActiveStep(2);
    setAgents(prev => prev.map((a, i) => i === 2 ? { ...a, status: 'working' } : a));
    addLog('scoring_agent', 'Scoring candidate batch against brief criteria', 'Evaluating systems pedigree, tech stack overlap, and retention stability.', 'info');

    let scoredCandidates = sourcedCandidates;
    if (!guestMode) {
      try {
        const scoreRes = await fetch('/api/scoring', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ candidates: sourcedCandidates, brief: activeBrief, companySignals }),
        });
        const scoreData = await scoreRes.json();
        if (scoreData.success && Array.isArray(scoreData.candidates) && scoreData.candidates.length > 0) {
          scoredCandidates = scoreData.candidates;
        }
      } catch (err) {
        console.warn('Live scoring fallback used:', err);
      }
    } else {
      await delay(700);
    }

    setCandidates(scoredCandidates);
    if (!guestMode) {
      syncCandidatesToServer(activeBrief.id, scoredCandidates, activeBrief);
    }
    setAgents(prev => prev.map((a, i) => i === 2 ? { ...a, status: 'done', metric: `${scoredCandidates.length} Ranked` } : a));
    addLog('scoring_agent', `Top ${scoredCandidates.length} candidates scored with evidence and risk flags`, 'Ranked shortlist ready for human review.', 'success');

    // Step 3: Human Approval Gate (Halts for judgment)
    setActiveStep(3);
    setAgents(prev => prev.map((a, i) => i === 3 ? { ...a, status: 'waiting_approval' } : a));
    addLog('approval_gate', 'HUMAN JUDGMENT REQUIRED: Shortlist awaiting founder approval', 'Review candidates on the right or approve batch outreach.', 'action_required');

    // Notify Slack/Telegram if configured
    fetch('/api/webhook/approval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notify: true, brief: activeBrief, shortlist: scoredCandidates.slice(0, 5) }),
    }).catch(() => {});

    setIsRunning(false);
    showToast('✨ Live Crustdata + AI pipeline completed up to Human Judgment Gate!');
  };

  const addLog = (
    agent: ActivityLog['agent'], 
    message: string, 
    detail: string, 
    level: ActivityLog['level']
  ) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      agent,
      message,
      detail,
      level
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  // Single Candidate Approval
  const handleApproveCandidate = (cand: Candidate) => {
    setCandidates(prev => {
      const updated = prev.map(c => c.id === cand.id ? { ...c, approvalStatus: 'approved' as const, stage: 'approved' as const } : c);
      if (!isGuest) syncCandidatesToServer(brief.id, updated);
      syncPipelineFromCandidates(updated);
      return updated;
    });
    addLog('approval_gate', `Human approved candidate: ${cand.name}`, `Founder signed off on shortlist profile. Unlocking outreach drafting.`, 'success');
    showToast(`Approved ${cand.name}! Opening personalized outreach draft...`);
    setSelectedCandidate({ ...cand, approvalStatus: 'approved', stage: 'approved' });
  };

  // Rejection (generates polite rejection email & persists for /emails)
  const handleRejectCandidate = (cand: Candidate, reason?: string) => {
    const finalReason = reason || 'Role alignment and current stack requirements.';
    const firstName = cand.name.split(' ')[0];
    const rejectionEmail = {
      id: `rej-${Date.now()}-${cand.id}`,
      subject: `Update regarding ${brief.title} at ${brief.companyName}`,
      body: `Hi ${firstName},\n\nThank you for your interest and for the impressive work you've done at ${cand.currentCompany}. After carefully reviewing your background for our ${brief.title} role, we've decided to move forward with candidates whose recent experience aligns more closely with our current priorities.\n\nWe'd love to stay connected for future openings at ${brief.companyName}.\n\nBest regards,\nFounding Team @ ${brief.companyName}`,
      reason: finalReason,
      sentAt: new Date().toISOString(),
      demoTestInbox: demoMode ? 'recruiting-demo@talentorbit.ai' : cand.email,
    };

    setCandidates(prev => {
      const updated = prev.map(c => c.id === cand.id ? { ...c, approvalStatus: 'rejected' as const, stage: 'rejected' as const, rejectionReason: finalReason, rejectionEmail } : c);
      if (!isGuest) syncCandidatesToServer(brief.id, updated);
      syncPipelineFromCandidates(updated);
      return updated;
    });
    addLog('approval_gate', `Human rejected candidate: ${cand.name}`, `Rejection email generated & saved to Emails page. Reason: ${finalReason}`, 'warning');
    showToast(`Rejected ${cand.name} — rejection email saved to Emails page.`);
  };

  // Batch Approve All (only approves unreviewed candidates & dispatches outreach emails)
  const handleBatchApproveAll = async () => {
    const pending = candidates.filter(c => c.approvalStatus === 'unreviewed');
    if (pending.length === 0) return;

    setAgents(prev => prev.map(a =>
      a.id === 'approval' ? { ...a, status: 'done', metric: `Approved (${pending.length})` } :
      a.id === 'outreach' ? { ...a, status: 'working', metric: `Sending (${pending.length})` } : a
    ));
    showToast(`Approving & dispatching outreach for ${pending.length} pending candidates...`);

    const draftedMap = new Map<string, OutreachDraft>();
    await Promise.all(
      pending.map(async (cand) => {
        try {
          const res = await fetch('/api/outreach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ candidate: cand, brief, companySignals: INITIAL_SIGNALS, dispatch: true }),
          });
          const data = await res.json();
          if (data.outreach) {
            draftedMap.set(cand.id, data.outreach);
          }
        } catch (err) {
          console.warn(`Outreach batch error for ${cand.name}:`, err);
        }
      })
    );

    setCandidates(prev => {
      const updated = prev.map(c => {
        if (c.approvalStatus !== 'unreviewed') return c;
        const sentDraft: OutreachDraft = draftedMap.get(c.id) || {
          id: `outreach-${Date.now()}-${c.id}`,
          candidateId: c.id,
          subject: `Building at ${brief.companyName} / ${c.name.split(' ')[0]} x ${brief.companyName}`,
          body: `Hi ${c.name.split(' ')[0]},\n\nImpressed by your work at ${c.currentCompany}. We're hiring a ${brief.title} at ${brief.companyName} and would love to connect.\n\nBest,\nFounding Team @ ${brief.companyName}`,
          followUpBody: `Hi ${c.name.split(' ')[0]} - quick bump on this!`,
          personalizedHooks: [`${c.currentCompany} experience`],
          status: 'sent',
          sentAt: new Date().toISOString(),
          channel: 'email',
          demoTestInbox: demoMode ? 'recruiting-demo@talentorbit.ai' : c.email,
        };
        return { ...c, approvalStatus: 'approved' as const, stage: 'contacted' as const, outreachMessage: sentDraft };
      });
      if (!isGuest) syncCandidatesToServer(brief.id, updated);
      return updated;
    });

    setActiveStep(5);
    setAgents(prev => prev.map(a =>
      a.id === 'approval' ? { ...a, status: 'done', metric: `Approved (${pending.length})` } :
      a.id === 'outreach' ? { ...a, status: 'done', metric: `Sent (${pending.length})` } :
      a.id === 'followup' ? { ...a, status: 'working', metric: 'Active (72h)' } : a
    ));
    addLog('approval_gate', `Batch Human Approval: ${pending.length} pending candidates approved`, 'Rejected candidates preserved. Personalized outreach dispatched to all newly approved candidates.', 'success');
    showToast(`✅ Approved & sent outreach to ${pending.length} candidates! Check Emails page.`);
  };

  // Send outreach
  const handleSendOutreach = (candidate: Candidate, draft: OutreachDraft) => {
    setCandidates(prev => {
      const updated = prev.map(c => c.id === candidate.id ? { ...c, stage: 'contacted' as const, outreachMessage: draft } : c);
      if (!isGuest) syncCandidatesToServer(brief.id, updated);
      return updated;
    });
    
    // Advance Outreach & Follow-up agents
    setAgents(prev => prev.map(a => 
      a.id === 'outreach' ? { ...a, status: 'done', metric: 'Sent' } :
      a.id === 'followup' ? { ...a, status: 'working', metric: 'Active (3d Wait)' } : a
    ));

    addLog(
      'outreach_agent', 
      `Outreach dispatched to ${candidate.name} (${demoMode ? 'Safe Demo Inbox: ' + draft.demoTestInbox : candidate.email})`, 
      `Subject: "${draft.subject}". Personalized engineer hooks applied.`, 
      'success'
    );

    addLog(
      'followup_agent', 
      `72-hour Follow-Up Timer initialized for ${candidate.name}`, 
      `If candidate does not reply within 3 days, automated follow-up bump will trigger.`, 
      'info'
    );

    setSelectedCandidate(null);
    showToast(`🚀 Outreach sent safely to ${draft.demoTestInbox}!`);
  };

  const handleReset = () => {
    clearSavedCandidates(brief.id);
    setAgents(initialAgents);
    setActiveStep(3);
    if (isGuest) {
      setBrief(GUEST_DUMMY_BRIEF);
      setCandidates(getGuestDummyCandidates());
      setLogs(INITIAL_ACTIVITY_LOGS);
      showToast('Guest demo reset to sample profiles');
    } else {
      runPipeline(brief, false);
      showToast('Resetting & re-sourcing live candidates...');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-[10px] bg-[#101D32] text-white font-medium text-xs shadow-lg flex items-center gap-2 border border-white/10"
          >
            <Sparkles className="h-4 w-4 text-[#C6F36B]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Guest Preview Banner */}
      {isGuest && (
        <div className="mb-6 p-4 rounded-[12px] border border-[#E6A23C]/40 bg-[#E6A23C]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#785300]">
          <span>
            <strong>Guest Preview Mode:</strong> Showing a sample dummy brief (<strong>Acme Demo Corp</strong>) and generic placeholder resumes (John Doe, Jane Smith). Log in as a company HR to post real JDs and source live candidates.
          </span>
          <Link
            href="/login"
            className="px-3.5 py-2 rounded-[8px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs flex-shrink-0 text-center transition-colors"
          >
            Company / HR Login →
          </Link>
        </div>
      )}

      {/* Top Banner & Demo Control Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-[14px] border border-[#172944] bg-[#101D32] text-white shadow-sm mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="p-1.5 rounded-[8px] bg-[#172944] text-[#C6F36B]">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              TalentOrbit Live Autonomous Run
            </h1>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#172944] text-[#C6F36B] border border-white/10">
              OPERATIONS COMMAND
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Watch the agents orchestrate end-to-end: from Crustdata profile ingestion to the human judgment gate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setDemoMode(!demoMode)}
            className={`px-3 py-2 rounded-[10px] text-xs font-mono font-medium border flex items-center gap-1.5 transition-colors ${
              demoMode
                ? 'bg-[#172944] border-[#C6F36B]/50 text-[#C6F36B]'
                : 'bg-[#0B1424] border-white/15 text-slate-300'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Safety: {demoMode ? 'ON (Test Inbox)' : 'OFF'}</span>
          </button>

          <button
            onClick={handleReset}
            className="px-3 py-2 rounded-[10px] bg-[#172944] hover:bg-white/10 text-slate-200 border border-white/15 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            onClick={handleRunSimulation}
            disabled={isRunning}
            className={`px-4 py-2 rounded-[10px] bg-[#C6F36B] hover:bg-[#B4E65B] text-[#101D32] font-semibold text-xs flex items-center gap-1.5 transition-colors ${
              isRunning ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-[#101D32]" />
            <span>{isRunning ? 'Running Pipeline...' : 'Run Autonomous Sequence'}</span>
          </button>
        </div>
      </div>

      {/* Main Flow: Visual Agents Graph */}
      <div className="mb-8">
        <AgentFlowDiagram agents={agents} activeStepIndex={activeStep} />
      </div>

      {/* Two Column Layout: Activity Feed & Candidate Shortlist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Live Streaming Log Stream & Brief Context */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Job Brief Summary Card */}
          <div className="rounded-[14px] border border-[#E5EAF0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2.5 mb-3">
              <span className="text-[11px] font-semibold text-[#101D32] uppercase tracking-wider flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-[#101D32]" />
                Active Search Brief
              </span>
              <span className="text-[11px] font-mono text-[#64748B] bg-[#F5F7FA] px-2 py-0.5 rounded-md border border-[#E5EAF0]">
                {brief.companyDomain}
              </span>
            </div>
            <h3 className="text-[15px] font-semibold text-[#172337]">{brief.title}</h3>
            <p className="text-xs text-[#64748B] mt-1 line-clamp-2 leading-relaxed">{brief.description}</p>

            <div className="mt-3.5 pt-3.5 border-t border-[#E5EAF0] grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-[#F5F7FA] p-2.5 rounded-[8px] border border-[#E5EAF0]">
                <div className="text-[#94A3B8] text-[10px] font-semibold uppercase">Salary Range</div>
                <div className="text-[#172337] font-semibold tabular-nums mt-0.5">{brief.searchSpec.salaryRange}</div>
              </div>
              <div className="bg-[#F5F7FA] p-2.5 rounded-[8px] border border-[#E5EAF0]">
                <div className="text-[#94A3B8] text-[10px] font-semibold uppercase">Work Arrangement</div>
                <div className="text-[#269B69] font-semibold uppercase mt-0.5">{brief.searchSpec.workArrangement}</div>
              </div>
            </div>
          </div>

          {/* Activity Log Feed */}
          <div className="rounded-[14px] border border-[#E5EAF0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#101D32]" />
                <span className="text-xs font-semibold text-[#172337] uppercase tracking-wider">
                  Live Agent Log Stream
                </span>
              </div>
              <span className="h-2 w-2 rounded-full bg-[#269B69] animate-pulse" />
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 text-xs font-mono">
              <AnimatePresence initial={false}>
                {logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-3 rounded-[10px] border leading-relaxed ${
                      log.level === 'action_required'
                        ? 'bg-[#E6A23C]/10 border-[#E6A23C]/40 text-[#785300]'
                        : log.level === 'success'
                        ? 'bg-[#269B69]/5 border-[#269B69]/30 text-[#172337]'
                        : 'bg-[#F5F7FA] border-[#E5EAF0] text-[#172337]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#94A3B8] mb-0.5">
                      <span className="font-semibold text-[#64748B]">[{log.agent}]</span>
                      <span>Just now</span>
                    </div>
                    <div className="font-semibold text-[#172337] text-xs font-sans">
                      {log.message}
                    </div>
                    {log.detail && (
                      <div className="text-[11px] text-[#64748B] mt-0.5 font-sans">
                        {log.detail}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Column: Vetted Candidate Shortlist */}
        <div className="lg:col-span-7">
          <CandidateShortlist
            candidates={candidates}
            onApprove={handleApproveCandidate}
            onReject={handleRejectCandidate}
            onOpenOutreach={(c) => setSelectedCandidate(c)}
            onBatchApproveAll={handleBatchApproveAll}
          />
        </div>
      </div>

      {/* Outreach Preview & Dispatch Drawer */}
      <AnimatePresence>
        {selectedCandidate && (
          <OutreachDrawer
            candidate={selectedCandidate}
            brief={brief}
            signals={INITIAL_SIGNALS}
            demoMode={demoMode}
            onClose={() => setSelectedCandidate(null)}
            onSendOutreach={handleSendOutreach}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
