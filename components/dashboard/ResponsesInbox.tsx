'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Trash2,
  Clock,
  Inbox,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Candidate } from '@/lib/types';

interface ResponsesInboxProps {
  candidates: Candidate[];
  demoMode: boolean;
  onDeleteAcceptedEmail: (candidateId: string) => void;
  onDeleteRejectedEmail: (candidateId: string) => void;
}

export function ResponsesInbox({
  candidates,
  demoMode,
  onDeleteAcceptedEmail,
  onDeleteRejectedEmail,
}: ResponsesInboxProps) {
  const [activeTab, setActiveTab] = useState<'accepted' | 'rejected'>('accepted');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleCollapse = (key: string) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const acceptedItems = candidates.filter(
    (c) => c.approvalStatus === 'approved' && c.outreachMessage
  );
  const rejectedItems = candidates.filter(
    (c) => c.approvalStatus === 'rejected' && c.rejectionEmail
  );

  return (
    <div className="rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EAF0] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-[10px] bg-[#101D32] text-[#C6F36B]">
            <Inbox className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#172337]">
              Segregated Responses &amp; Email Log
            </h3>
            <p className="text-xs text-[#64748B]">
              Click any email to collapse or expand, or delete dispatched outreach and rejection notices.
            </p>
          </div>
        </div>

        {/* Segregated Tabs */}
        <div className="flex rounded-[10px] bg-[#F5F7FA] p-1 border border-[#E5EAF0]">
          <button
            onClick={() => setActiveTab('accepted')}
            className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'accepted'
                ? 'bg-[#269B69]/15 text-[#1a734c] border border-[#269B69]/30'
                : 'text-[#64748B] hover:text-[#172337]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="tabular-nums">Accepted ({acceptedItems.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'rejected'
                ? 'bg-[#DC6262]/15 text-[#b33c3c] border border-[#DC6262]/30'
                : 'text-[#64748B] hover:text-[#172337]'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" />
            <span className="tabular-nums">Rejected ({rejectedItems.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'accepted' ? (
        <div className="space-y-3">
          {acceptedItems.length === 0 ? (
            <div className="p-8 text-center rounded-[10px] border border-dashed border-[#E5EAF0] text-xs text-[#94A3B8] font-mono">
              No accepted outreach emails yet. Approve a candidate and send outreach to see it here.
            </div>
          ) : (
            <AnimatePresence>
              {acceptedItems.map((cand) => {
                const msg = cand.outreachMessage!;
                const key = `acc-${cand.id}`;
                const isCollapsed = !expandedIds[key];

                return (
                  <motion.div
                    key={cand.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className={`rounded-[12px] border overflow-hidden transition-colors ${
                      isCollapsed
                        ? 'border-[#E5EAF0] bg-[#F5F7FA]'
                        : 'border-[#269B69]/40 bg-white shadow-sm'
                    }`}
                  >
                    <div
                      onClick={() => toggleCollapse(key)}
                      className="p-4 flex items-start justify-between gap-3 cursor-pointer select-none hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#172337]">{cand.name}</span>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#269B69]/15 text-[#1a734c]">
                            {msg.status === 'sent' ? 'SENT' : 'DRAFT'}
                          </span>
                          {demoMode && (
                            <span className="text-[11px] font-mono text-[#64748B] flex items-center gap-1">
                              <ShieldCheck className="h-3 w-3 text-[#269B69]" />
                              {msg.demoTestInbox || 'recruiting-demo@talentorbit.ai'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-[#64748B] mt-1 truncate">
                          Subject: <span className="text-[#172337] font-medium">{msg.subject}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAcceptedEmail(cand.id);
                          }}
                          className="p-1.5 rounded-[8px] bg-white hover:bg-[#DC6262]/10 text-[#64748B] hover:text-[#DC6262] border border-[#E5EAF0] hover:border-[#DC6262]/40 transition-colors"
                          title="Delete email"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[#94A3B8] p-1">
                          {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                        </span>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="px-4 pb-4 space-y-2.5 border-t border-[#E5EAF0] pt-3 bg-white"
                        >
                          <p className="text-[13px] text-[#172337] whitespace-pre-line bg-[#F5F7FA] p-3.5 rounded-[10px] border border-[#E5EAF0] leading-relaxed">
                            {msg.body}
                          </p>

                          {msg.followUpBody && (
                            <div className="text-xs text-[#64748B] flex items-start gap-2 pt-1">
                              <Clock className="h-3.5 w-3.5 text-[#101D32] flex-shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-[#101D32]">72h Follow-up Queued:</strong> {msg.followUpBody}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {rejectedItems.length === 0 ? (
            <div className="p-8 text-center rounded-[10px] border border-dashed border-[#E5EAF0] text-xs text-[#94A3B8] font-mono">
              No rejected candidate emails yet. Reject a candidate to generate a polite pass email here.
            </div>
          ) : (
            <AnimatePresence>
              {rejectedItems.map((cand) => {
                const rej = cand.rejectionEmail!;
                const key = `rej-${cand.id}`;
                const isCollapsed = !expandedIds[key];

                return (
                  <motion.div
                    key={cand.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className={`rounded-[12px] border overflow-hidden transition-colors ${
                      isCollapsed
                        ? 'border-[#E5EAF0] bg-[#F5F7FA]'
                        : 'border-[#DC6262]/40 bg-white shadow-sm'
                    }`}
                  >
                    <div
                      onClick={() => toggleCollapse(key)}
                      className="p-4 flex items-start justify-between gap-3 cursor-pointer select-none hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#172337]">{cand.name}</span>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#DC6262]/15 text-[#b33c3c]">
                            REJECTION EMAIL
                          </span>
                          {demoMode && (
                            <span className="text-[11px] font-mono text-[#64748B] flex items-center gap-1">
                              <ShieldCheck className="h-3 w-3 text-[#64748B]" />
                              {rej.demoTestInbox || 'recruiting-demo@talentorbit.ai'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-[#64748B] mt-1 truncate">
                          Subject: <span className="text-[#172337] font-medium">{rej.subject}</span>
                        </div>
                        <div className="text-[11px] text-[#9A6700] mt-0.5 truncate">
                          Internal Reason: {rej.reason}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRejectedEmail(cand.id);
                          }}
                          className="p-1.5 rounded-[8px] bg-white hover:bg-[#DC6262]/10 text-[#64748B] hover:text-[#DC6262] border border-[#E5EAF0] hover:border-[#DC6262]/40 transition-colors"
                          title="Delete rejection email"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[#94A3B8] p-1">
                          {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                        </span>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="px-4 pb-4 border-t border-[#E5EAF0] pt-3 bg-white"
                        >
                          <p className="text-[13px] text-[#172337] whitespace-pre-line bg-[#F5F7FA] p-3.5 rounded-[10px] border border-[#E5EAF0] leading-relaxed">
                            {rej.body}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      )}
    </div>
  );
}
