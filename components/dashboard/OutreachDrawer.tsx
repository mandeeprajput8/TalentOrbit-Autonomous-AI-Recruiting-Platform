'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Send,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import { Candidate, CompanySignals, JobBrief, OutreachDraft } from '@/lib/types';

interface OutreachDrawerProps {
  candidate: Candidate | null;
  brief: JobBrief;
  signals?: CompanySignals;
  demoMode: boolean;
  onClose: () => void;
  onSendOutreach: (candidate: Candidate, draft: OutreachDraft) => void;
}

export function OutreachDrawer({
  candidate,
  brief,
  signals,
  demoMode,
  onClose,
  onSendOutreach,
}: OutreachDrawerProps) {
  if (!candidate) return null;

  const [activeTab, setActiveTab] = useState<'initial' | 'followup'>('initial');
  const [subject, setSubject] = useState(
    candidate.outreachMessage?.subject ||
      `Building autonomous AI agents at ${brief.companyName} / ${candidate.name.split(' ')[0]} x ${brief.companyName}`
  );
  const [body, setBody] = useState(
    candidate.outreachMessage?.body ||
      `Hi ${candidate.name.split(' ')[0]},\n\nI lead engineering at ${brief.companyName}. I was checking out your work at ${candidate.currentCompany}—really impressed by your systems background and deep execution across ${candidate.skills.slice(0, 2).join(' & ')}.\n\nWe just closed our Series A with top tier investors and are scaling our core agent runtime. Given your background, you'd have massive leverage here from day zero.\n\nWould you be open to a casual 15-minute sync this Thursday or Friday to swap notes?\n\nBest,\nFounding Team @ ${brief.companyName}`
  );
  const [followUp, setFollowUp] = useState(
    candidate.outreachMessage?.followUpBody ||
      `Hi ${candidate.name.split(' ')[0]} - quick bump on this. We're locking in our founding engineering cohort this week and would love to connect if you have 10 mins!`
  );

  const [isCopied, setIsCopied] = useState(false);
  const [isDispatched, setIsDispatched] = useState(candidate.stage === 'contacted');
  const [isSending, setIsSending] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDispatch = async () => {
    setIsSending(true);
    try {
      const res = await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate,
          brief,
          companySignals: signals,
          dispatch: true,
        }),
      });
      const data = await res.json();
      const draft: OutreachDraft = data.outreach || {
        id: `outreach-${Date.now()}`,
        candidateId: candidate.id,
        subject,
        body,
        followUpBody: followUp,
        personalizedHooks: [
          `Referenced ${candidate.currentCompany} tenure`,
          `Integrated ${brief.companyName} signals`,
        ],
        status: 'sent',
        sentAt: new Date().toISOString(),
        channel: 'email',
        demoTestInbox: demoMode ? 'recruiting-demo@talentorbit.ai' : candidate.email,
      };
      draft.subject = subject;
      draft.body = body;
      draft.followUpBody = followUp;
      setIsDispatched(true);
      onSendOutreach(candidate, draft);
    } catch (err) {
      console.error('Outreach dispatch error:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-[#0B1424]/60 backdrop-blur-xs">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="w-full max-w-xl h-full bg-white border-l border-[#E5EAF0] flex flex-col justify-between overflow-y-auto shadow-2xl"
      >
        <div>
          {/* Deep Navy Drawer Header */}
          <div className="bg-[#101D32] text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-[8px] bg-[#172944] text-[#C6F36B]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Personalized Outreach Studio</h3>
                <p className="text-xs text-slate-300">
                  Target: <strong className="text-[#C6F36B]">{candidate.name}</strong> ({candidate.currentCompany})
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-[8px] bg-[#172944] hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* Demo Safety Banner */}
            {demoMode && (
              <div className="p-3 rounded-[10px] bg-[#C6F36B]/20 border border-[#C6F36B] flex items-center gap-2.5 text-xs text-[#101D32]">
                <ShieldCheck className="h-4 w-4 text-[#101D32] flex-shrink-0" />
                <span>
                  <strong>Demo Mode Active:</strong> Safe test inbox{' '}
                  <code className="font-mono font-semibold">recruiting-demo@talentorbit.ai</code> will receive this email.
                </span>
              </div>
            )}

            {/* Tab selector */}
            <div className="flex rounded-[10px] bg-[#F5F7FA] p-1 border border-[#E5EAF0]">
              <button
                onClick={() => setActiveTab('initial')}
                className={`flex-1 py-2 text-xs font-semibold rounded-[8px] transition-all ${
                  activeTab === 'initial'
                    ? 'bg-[#101D32] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#172337]'
                }`}
              >
                Initial Outreach (Step 1)
              </button>
              <button
                onClick={() => setActiveTab('followup')}
                className={`flex-1 py-2 text-xs font-semibold rounded-[8px] transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'followup'
                    ? 'bg-[#101D32] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#172337]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>+3 Days Auto-Follow-up</span>
              </button>
            </div>

            {activeTab === 'initial' ? (
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase">Subject Line</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-xs text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase">Email Body</label>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={9}
                    className="w-full mt-1 p-3 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] leading-relaxed"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-[10px] bg-[#269B69]/10 border border-[#269B69]/30 text-xs text-[#172337]">
                  <strong className="text-[#269B69]">Automated Follow-Up Logic:</strong> This follow-up triggers automatically 72 hours after initial send if candidate has not replied.
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase">Follow-up Message</label>
                  <textarea
                    value={followUp}
                    onChange={(e) => setFollowUp(e.target.value)}
                    rows={6}
                    className="w-full mt-1 p-3 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* AI Hooks Used Badge */}
            <div className="p-3 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0] text-xs text-[#64748B]">
              <span className="font-semibold text-[#172337]">Personalized AI Signals: </span>
              <span>
                {candidate.currentCompany} architecture • Company growth signals • {candidate.skills[0] || 'Engineering'} expertise
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-[#E5EAF0] px-6 py-4 bg-[#F5F7FA] flex items-center justify-between gap-3">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-[8px] bg-white hover:bg-slate-50 text-[#172337] text-xs font-medium flex items-center gap-1.5 transition-colors border border-[#E5EAF0]"
          >
            {isCopied ? <CheckCircle2 className="h-3.5 w-3.5 text-[#269B69]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-white hover:bg-slate-50 text-[#64748B] text-xs font-medium border border-[#E5EAF0]"
            >
              Close
            </button>
            <button
              onClick={handleDispatch}
              disabled={isDispatched || isSending}
              className={`px-5 py-2 rounded-[8px] font-semibold text-xs flex items-center gap-1.5 transition-colors ${
                isDispatched
                  ? 'bg-[#269B69]/15 text-[#269B69] border border-[#269B69]/30 cursor-default'
                  : 'bg-[#101D32] hover:bg-[#172944] text-white'
              }`}
            >
              {isDispatched ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Outreach Dispatched</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 text-[#C6F36B]" />
                  <span>{isSending ? 'Sending...' : demoMode ? 'Send to Demo Inbox' : 'Send to Candidate'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
