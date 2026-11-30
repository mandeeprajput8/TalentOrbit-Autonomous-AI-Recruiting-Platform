'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowLeft, Sparkles, Building2, ArrowRight } from 'lucide-react';
import { ResponsesInbox } from '@/components/dashboard/ResponsesInbox';
import { Candidate, JobBrief } from '@/lib/types';
import { INITIAL_BRIEF, getInitialCandidates } from '@/lib/store';
import { loadSavedBrief, loadSavedCandidates, saveCandidates } from '@/lib/storage';

export default function EmailsPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [hrUser, setHrUser] = useState<{ empId: string; companyName: string; companyDomain: string } | null>(null);
  const [historyBriefs, setHistoryBriefs] = useState<Array<JobBrief & { candidates?: Candidate[] }>>([]);
  const [selectedBriefId, setSelectedBriefId] = useState<string>('');
  const [brief, setBrief] = useState<JobBrief>(INITIAL_BRIEF);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then(async (auth) => {
        if (!auth.authenticated || !auth.user) {
          setAuthChecked(true);
          return;
        }
        setHrUser(auth.user);

        const histRes = await fetch('/api/briefs/history');
        const histData = await histRes.json();
        const serverBriefs: Array<JobBrief & { candidates?: Candidate[] }> = histData.briefs || [];

        if (serverBriefs.length > 0) {
          setHistoryBriefs(serverBriefs);
          const first = serverBriefs[0];
          setSelectedBriefId(first.id);
          setBrief(first);
          const localCands = loadSavedCandidates(first.id);
          setCandidates(
            (first.candidates && first.candidates.length > 0 ? first.candidates : localCands) || []
          );
        } else {
          const savedBrief = loadSavedBrief() || INITIAL_BRIEF;
          setBrief(savedBrief);
          setSelectedBriefId(savedBrief.id);
          setCandidates(loadSavedCandidates(savedBrief.id) || getInitialCandidates());
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const handleSelectBrief = (id: string) => {
    setSelectedBriefId(id);
    const found = historyBriefs.find((b) => b.id === id);
    if (found) {
      setBrief(found);
      const localCands = loadSavedCandidates(found.id);
      setCandidates((found.candidates && found.candidates.length > 0 ? found.candidates : localCands) || []);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const syncUpdatedCandidates = (updated: Candidate[]) => {
    saveCandidates(brief.id, updated);
    fetch('/api/briefs/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ briefId: brief.id, candidates: updated }),
    }).catch(() => {});
  };

  const handleDeleteAcceptedEmail = (candidateId: string) => {
    setCandidates((prev) => {
      const updated = prev.map((c) => (c.id === candidateId ? { ...c, outreachMessage: undefined } : c));
      syncUpdatedCandidates(updated);
      return updated;
    });
    showToast('Deleted accepted outreach email.');
  };

  const handleDeleteRejectedEmail = (candidateId: string) => {
    setCandidates((prev) => {
      const updated = prev.map((c) => (c.id === candidateId ? { ...c, rejectionEmail: undefined } : c));
      syncUpdatedCandidates(updated);
      return updated;
    });
    showToast('Deleted rejection email.');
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
            Sign in as your company&apos;s HR mediator to view dispatched outreach and rejection emails for your posted job descriptions.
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
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-[#101D32] border border-[#E5EAF0] mb-2">
            <Mail className="h-3.5 w-3.5 text-[#101D32]" />
            OUTREACH &amp; REJECTION INBOX
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#172337] tracking-tight">
            Emails &amp; Candidate Responses
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Active Role: <strong className="text-[#172337]">{brief.title}</strong> ({brief.companyName})
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {historyBriefs.length > 0 && (
            <select
              value={selectedBriefId}
              onChange={(e) => handleSelectBrief(e.target.value)}
              className="px-3 py-2 rounded-[10px] bg-white border border-[#E5EAF0] text-xs text-[#172337] font-mono focus:outline-none focus:border-[#101D32]"
            >
              {historyBriefs.map((hb) => (
                <option key={hb.id} value={hb.id}>
                  {hb.title} ({hb.companyName})
                </option>
              ))}
            </select>
          )}
          <Link
            href="/demo"
            className="px-4 py-2 rounded-[10px] bg-white hover:bg-slate-50 text-[#172337] border border-[#E5EAF0] text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Live Demo</span>
          </Link>
        </div>
      </div>

      <ResponsesInbox
        candidates={candidates}
        demoMode={true}
        onDeleteAcceptedEmail={handleDeleteAcceptedEmail}
        onDeleteRejectedEmail={handleDeleteRejectedEmail}
      />
    </div>
  );
}
