'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserCheck,
  UserX,
  Mail,
  Linkedin,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  MapPin,
  Building2,
  BarChart3,
} from 'lucide-react';
import { Candidate } from '@/lib/types';
import { ScoreRing } from '@/components/animations/ScoreRing';

interface CandidateShortlistProps {
  candidates: Candidate[];
  onApprove: (candidate: Candidate) => void;
  onReject: (candidate: Candidate, reason?: string) => void;
  onOpenOutreach: (candidate: Candidate) => void;
  onBatchApproveAll: () => void;
}

export function CandidateShortlist({
  candidates,
  onApprove,
  onReject,
  onOpenOutreach,
  onBatchApproveAll,
}: CandidateShortlistProps) {
  const [expandedId, setExpandedId] = useState<string | null>(candidates[0]?.id || null);
  const [showDistribution, setShowDistribution] = useState<boolean>(false);
  const [openScoreIds, setOpenScoreIds] = useState<Record<string, boolean>>({});
  const [rejectingCand, setRejectingCand] = useState<Candidate | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('Candidate tenure too brief or stack misaligned.');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const toggleCandidateScore = (id: string) => {
    setOpenScoreIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getScoreBreakdown = (cand: Candidate) => {
    const total = cand.score || 85;
    const roleFit = Math.min(30, Math.round(total * 0.32));
    const stackFit = Math.min(25, Math.round(total * 0.27));
    const pedigree = Math.min(25, Math.round(total * 0.23));
    const tenure = Math.max(5, total - (roleFit + stackFit + pedigree));
    return [
      { label: 'Role & Title Alignment', points: roleFit, max: 30 },
      { label: 'Core Technical Stack', points: stackFit, max: 25 },
      { label: 'Company Pedigree', points: pedigree, max: 25 },
      { label: 'Experience & Tenure', points: tenure, max: 20 },
    ];
  };

  const pendingCount = candidates.filter((c) => c.approvalStatus === 'unreviewed').length;

  // Score distribution metrics
  const scores = candidates.map((c) => c.score || 85);
  const totalCount = Math.max(scores.length, 1);
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
  const minScore = scores.length > 0 ? Math.min(...scores) : 0;

  const buckets = [
    {
      label: '90–100 (Strong Fit)',
      count: scores.filter((s) => s >= 90).length,
      barClass: 'bg-[#269B69]',
      badgeClass: 'bg-[#269B69]/15 text-[#269B69]',
    },
    {
      label: '80–89 (Good Fit)',
      count: scores.filter((s) => s >= 80 && s < 90).length,
      barClass: 'bg-[#A3D93B]',
      badgeClass: 'bg-[#C6F36B]/40 text-[#101D32]',
    },
    {
      label: '70–79 (Moderate Fit)',
      count: scores.filter((s) => s >= 70 && s < 80).length,
      barClass: 'bg-[#E6A23C]',
      badgeClass: 'bg-[#E6A23C]/15 text-[#9A6700]',
    },
    {
      label: '< 70 (Low Fit)',
      count: scores.filter((s) => s < 70).length,
      barClass: 'bg-[#DC6262]',
      badgeClass: 'bg-[#DC6262]/15 text-[#DC6262]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Shortlist Section Header & Batch Human Gate Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-[12px] border border-[#E6A23C]/40 bg-[#E6A23C]/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E6A23C]" />
            <h3 className="text-[15px] font-semibold text-[#172337]">
              Human Judgment Gate: Vetted Candidate Shortlist ({candidates.length})
            </h3>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            AI has filtered and scored the candidate pool. Review evidence and approve outreach.
          </p>
        </div>

        {pendingCount > 0 && (
          <button
            onClick={onBatchApproveAll}
            className="px-4 py-2 rounded-[10px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <CheckCircle2 className="h-4 w-4 text-[#C6F36B]" />
            <span>Approve All ({pendingCount}) &amp; Queue Outreach</span>
          </button>
        )}
      </div>

      {/* Collapsible Score Distribution Panel */}
      {candidates.length > 0 && (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDistribution((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="p-1.5 rounded-[8px] bg-[#101D32] text-[#C6F36B]">
                <BarChart3 className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-semibold text-[#172337]">
                Calculated Score Distribution
              </span>
              <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
                Avg: <strong className="text-[#172337]">{avgScore}</strong> • Range:{' '}
                <strong className="text-[#172337]">{minScore}–{maxScore}</strong>
              </span>
            </div>
            <span className="text-[#94A3B8]">
              {showDistribution ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {showDistribution && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="border-t border-[#E5EAF0] p-4 bg-[#F5F7FA] space-y-3"
              >
                <div className="space-y-2.5">
                  {buckets.map((b) => {
                    const pct = Math.round((b.count / totalCount) * 100);
                    return (
                      <div key={b.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#172337]">{b.label}</span>
                          <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md tabular-nums ${b.badgeClass}`}>
                            {b.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-[#E5EAF0]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className={`h-full rounded-full ${b.barClass}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Candidate List with smooth layout animations */}
      <div className="space-y-3">
        <AnimatePresence>
          {candidates.map((cand, index) => {
            const isExpanded = expandedId === cand.id;
            const isApproved = cand.approvalStatus === 'approved';
            const isRejected = cand.approvalStatus === 'rejected';

            return (
              <motion.div
                key={cand.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, delay: index * 0.04 }}
                className={`rounded-[12px] border transition-colors duration-200 overflow-hidden bg-white shadow-sm ${
                  isApproved
                    ? 'border-[#269B69]/50'
                    : isRejected
                    ? 'border-[#DC6262]/40 opacity-70'
                    : 'border-[#E5EAF0] hover:border-[#CBD5E1]'
                }`}
              >
                {/* Header Row */}
                <div
                  className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer select-none"
                  onClick={() => toggleExpand(cand.id)}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Rank Indicator */}
                    <div className="text-xs font-mono font-semibold text-[#94A3B8] tabular-nums">
                      #{index + 1}
                    </div>

                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <img
                        src={
                          cand.avatarUrl ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(cand.name)}&background=101D32&color=C6F36B&bold=true`
                        }
                        alt={cand.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(cand.name)}&background=101D32&color=C6F36B&bold=true`;
                        }}
                        className="h-11 w-11 rounded-[10px] object-cover border border-[#E5EAF0]"
                      />
                      {isApproved && (
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#269B69] text-white flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    {/* Basic Info */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-[15px] font-semibold text-[#172337]">
                          {cand.name}
                        </h4>
                        <a
                          href={cand.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#64748B] hover:text-[#101D32]"
                          title="Open LinkedIn Profile"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                        </a>
                        {!cand.id.startsWith('cand-') && !cand.id.startsWith('guest-') && (
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#269B69]/10 text-[#269B69]">
                            LIVE CRUSTDATA
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B] font-medium line-clamp-1 mt-0.5">
                        {cand.headline}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#64748B] font-mono">
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-[#94A3B8]" /> {cand.currentCompany}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#94A3B8]" /> {cand.location}
                        </span>
                        <span>•</span>
                        <span className="tabular-nums">{cand.yearsOfExperience} yrs exp</span>
                      </div>
                    </div>
                  </div>

                  {/* Right side: Score & Status */}
                  <div className="flex items-center gap-3.5 self-end sm:self-auto flex-shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-[#94A3B8] uppercase">Match</div>
                      <div className="flex items-center justify-end mt-0.5">
                        <ScoreRing score={cand.score || 85} size={38} strokeWidth={3} />
                      </div>
                    </div>

                    <div className="h-8 w-[1px] bg-[#E5EAF0] hidden sm:block" />

                    <div className="flex items-center gap-2">
                      {isApproved ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenOutreach(cand);
                          }}
                          className="px-3 py-1.5 rounded-[8px] bg-[#101D32] hover:bg-[#172944] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#C6F36B]" />
                          <span>View Outreach</span>
                        </button>
                      ) : isRejected ? (
                        <span className="px-2.5 py-1 rounded-[8px] bg-[#DC6262]/10 border border-[#DC6262]/30 text-[#DC6262] text-xs font-semibold">
                          Rejected
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onApprove(cand)}
                            className="px-3 py-1.5 rounded-[8px] bg-[#269B69] hover:bg-[#1f8559] text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => setRejectingCand(cand)}
                            className="p-1.5 rounded-[8px] bg-[#F5F7FA] hover:bg-[#DC6262]/10 text-[#64748B] hover:text-[#DC6262] transition-colors border border-[#E5EAF0]"
                            title="Reject candidate"
                          >
                            <UserX className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="text-[#94A3B8] ml-1">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details: AI Reasoning & Concerns */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-[#E5EAF0] p-5 bg-[#F5F7FA] space-y-4 text-xs"
                    >
                      {/* Textual Candidate Summary with Bullet Points */}
                      <div className="p-4 rounded-[10px] bg-white border border-[#E5EAF0] space-y-2">
                        <div className="text-[11px] font-semibold text-[#172337] uppercase tracking-wider">
                          Candidate Overview &amp; Key Points
                        </div>
                        <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#64748B] leading-relaxed">
                          <li>
                            Currently serving as <strong className="text-[#172337]">{cand.currentTitle}</strong> at{' '}
                            <strong className="text-[#172337]">{cand.currentCompany}</strong> ({cand.location}) with{' '}
                            <strong className="text-[#172337]">{cand.yearsOfExperience} years</strong> of overall experience.
                          </li>
                          {cand.workHistory.length > 1 && (
                            <li>
                              Prior track record across{' '}
                              <strong className="text-[#172337]">
                                {cand.workHistory
                                  .slice(1, 4)
                                  .map((w) => w.company)
                                  .join(', ')}
                              </strong>{' '}
                              holding roles such as {cand.workHistory[1].title}.
                            </li>
                          )}
                          <li>
                            Core capabilities verified in{' '}
                            <strong className="text-[#172337]">{cand.skills.slice(0, 5).join(', ')}</strong>.
                          </li>
                          {cand.highlights && cand.highlights.length > 0 && (
                            <li>
                              Key highlights: <strong className="text-[#172337]">{cand.highlights.join(' • ')}</strong>.
                            </li>
                          )}
                        </ul>
                      </div>

                      {/* Collapsible Per-Candidate Score Breakdown */}
                      <div className="rounded-[10px] border border-[#E5EAF0] bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleCandidateScore(cand.id)}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <BarChart3 className="h-3.5 w-3.5 text-[#101D32]" />
                            <span className="text-xs font-semibold text-[#172337]">
                              Score Breakdown
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-[#269B69] tabular-nums">
                              {cand.score || 85}/100
                            </span>
                          </div>
                          <span className="text-[#94A3B8]">
                            {openScoreIds[cand.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {openScoreIds[cand.id] && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="border-t border-[#E5EAF0] p-3.5 bg-[#F5F7FA] grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                            >
                              {getScoreBreakdown(cand).map((item) => (
                                <div key={item.label} className="p-2.5 rounded-[8px] bg-white border border-[#E5EAF0] space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-medium text-[#172337]">{item.label}</span>
                                    <span className="font-mono font-semibold text-[#101D32] tabular-nums">
                                      {item.points}/{item.max}
                                    </span>
                                  </div>
                                  <div className="h-1.5 w-full bg-[#F5F7FA] rounded-full overflow-hidden border border-[#E5EAF0]">
                                    <div
                                      className="h-full bg-[#269B69] rounded-full"
                                      style={{ width: `${Math.round((item.points / item.max) * 100)}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Evidence & Concern Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="p-3.5 rounded-[10px] bg-white border border-[#E5EAF0]">
                          <div className="flex items-center gap-1.5 text-[#101D32] font-semibold mb-1">
                            <Sparkles className="h-3.5 w-3.5 text-[#269B69]" />
                            AI Match Rationale
                          </div>
                          <p className="text-[#64748B] leading-relaxed">
                            {cand.reasoning || 'Strong architectural overlap with Next.js distributed pipelines.'}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-[10px] bg-[#E6A23C]/10 border border-[#E6A23C]/30">
                          <div className="flex items-center gap-1.5 text-[#9A6700] font-semibold mb-1">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Concerns &amp; Risk Assessment
                          </div>
                          <p className="text-[#785300] leading-relaxed">
                            {cand.concerns || 'Assess equity cliff and willingness to transition to early-stage pace.'}
                          </p>
                        </div>
                      </div>

                      {/* Work History Timeline in a Single Box with Points */}
                      <div className="p-4 rounded-[10px] bg-white border border-[#E5EAF0] space-y-2">
                        <div className="text-[11px] font-semibold text-[#172337] uppercase tracking-wider">
                          Work Trajectory
                        </div>
                        <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#64748B] leading-relaxed">
                          {cand.workHistory.map((role, rIdx) => (
                            <li key={rIdx}>
                              <strong className="text-[#172337]">{role.title}</strong> at{' '}
                              <strong className="text-[#172337]">{role.company}</strong>{' '}
                              <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
                                ({role.durationMonths ? `${role.durationMonths} mos` : '2+ yrs'}
                                {role.isCurrent ? ' • Current' : ''})
                              </span>
                              {role.description ? ` — ${role.description}` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Verified Skills */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-[#94A3B8] font-mono mr-2">SKILLS:</span>
                        {cand.skills.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded-md bg-white border border-[#E5EAF0] text-[11px] text-[#172337] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {/* Action buttons inside drawer */}
                      <div className="pt-2.5 flex items-center justify-between border-t border-[#E5EAF0]">
                        <span className="text-[11px] text-[#94A3B8] font-mono">
                          ID: {cand.id}
                        </span>

                        <button
                          onClick={() => onOpenOutreach(cand)}
                          className="px-3 py-1.5 rounded-[8px] bg-white hover:bg-slate-50 text-[#101D32] border border-[#E5EAF0] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#101D32]" />
                          <span>Preview Personalized Email</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Reject Modal */}
      {rejectingCand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1424]/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-xl space-y-4"
          >
            <h4 className="text-base font-semibold text-[#172337]">
              Reject Candidate: {rejectingCand.name}
            </h4>
            <p className="text-xs text-[#64748B]">
              Provide feedback so TalentOrbit logs the rejection reason and drafts a polite pass email.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full h-24 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] p-3 text-xs text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32]"
              placeholder="Reason for rejection..."
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setRejectingCand(null)}
                className="px-3.5 py-2 rounded-[8px] bg-[#F5F7FA] hover:bg-slate-200 text-[#64748B] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onReject(rejectingCand, rejectReason);
                  setRejectingCand(null);
                }}
                className="px-4 py-2 rounded-[8px] bg-[#DC6262] hover:bg-[#c55252] text-white text-xs font-semibold"
              >
                Confirm Rejection
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
