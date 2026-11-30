'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  FileText,
  Search,
  Sparkles,
  UserCheck,
  Mail,
  Clock,
  CheckCircle2,
  ShieldCheck,
  BrainCircuit,
  Database,
} from 'lucide-react';

interface Stage {
  id: number;
  title: string;
  badge: string;
  tagline: string;
  description: string;
  icon: any;
  isGate?: boolean;
  mockUi: React.ReactNode;
}

export function GlowingPipeline() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 20,
    restDelta: 0.001,
  });

  const stages: Stage[] = [
    {
      id: 1,
      title: 'Intake & Specification',
      badge: 'Stage 01 • Autonomous',
      tagline: 'Founder Brief → Machine-Executable Search Spec',
      description:
        'Drop in a conversational brief or job description. Our Brief Parser extracts hard skills, seniority levels, target and anti-target companies, and work culture expectations in seconds.',
      icon: FileText,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2.5 mb-3 text-xs">
            <span className="text-[#101D32] font-mono font-medium flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#C6F36B]" />
              brief_parser.agent
            </span>
            <span className="text-[#269B69] font-mono text-[10px] font-semibold bg-[#269B69]/10 px-2 py-0.5 rounded-md">
              PARSED 100%
            </span>
          </div>
          <p className="text-xs text-[#64748B] italic mb-3">
            &ldquo;We need a founding full stack AI engineer in SF or remote who knows Next.js &amp; agent frameworks...&rdquo;
          </p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-[8px] bg-[#F5F7FA] p-2.5 border border-[#E5EAF0]">
              <div className="text-[#94A3B8] text-[10px] font-medium">TARGET TITLES</div>
              <div className="text-[#172337] font-semibold mt-0.5">Founding AI Eng, Staff Eng</div>
            </div>
            <div className="rounded-[8px] bg-[#F5F7FA] p-2.5 border border-[#E5EAF0]">
              <div className="text-[#94A3B8] text-[10px] font-medium">CORE STACK</div>
              <div className="text-[#172337] font-semibold mt-0.5">Next.js, TS, LangGraph, Python</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 2,
      title: 'Real-Time Sourcing',
      badge: 'Stage 02 • Autonomous',
      tagline: 'Live Crustdata API Discovery + Signals',
      description:
        "Queries Crustdata's live database of 1B+ professional profiles. Gathers employment history, tenure, tech stack footprint, and matches hiring company funding & growth velocity.",
      icon: Search,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2.5 mb-3 text-xs">
            <span className="text-[#101D32] font-mono font-medium flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-[#64748B]" />
              crustdata_sourcing.api
            </span>
            <span className="text-[#101D32] bg-[#C6F36B]/40 px-2 py-0.5 rounded-md font-mono font-semibold text-[10px]">
              112 PROFILES
            </span>
          </div>
          <div className="space-y-2">
            {[
              { name: 'Elena Rostova', role: 'Principal Architect', comp: 'AgentCraft Systems', tag: 'Ex-Scale AI' },
              { name: 'Marcus Vance', role: 'Staff AI Engineer', comp: 'HyperScale', tag: 'Next.js Core' },
            ].map((p, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#F5F7FA] border border-[#E5EAF0] text-xs"
              >
                <div>
                  <div className="text-[#172337] font-semibold">{p.name}</div>
                  <div className="text-[#64748B] text-[11px]">
                    {p.role} • {p.comp}
                  </div>
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white text-[#101D32] border border-[#E5EAF0]">
                  {p.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Evidence-Based Scoring',
      badge: 'Stage 03 • Autonomous',
      tagline: 'LLM Candidate Analysis & Risk Auditing',
      description:
        'Scores every profile from 0 to 100 based on true technical leverage. Generates an evidence-backed rationale, tenure stability metrics, and potential candidate hesitation concerns.',
      icon: Sparkles,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2.5 mb-2.5 text-xs">
            <span className="text-[#101D32] font-mono font-medium flex items-center gap-1.5">
              <BrainCircuit className="h-3.5 w-3.5 text-[#64748B]" />
              scoring_agent.eval
            </span>
            <div className="flex items-center gap-1 text-[#101D32] font-semibold tabular-nums text-xs">
              <span className="text-lg">96</span>/100
            </div>
          </div>
          <div className="text-xs text-[#64748B] mb-2.5 leading-relaxed">
            <span className="text-[#269B69] font-semibold">Evidence:</span> Built enterprise multi-agent workflows at Scale AI and core billing UI at Stripe.
          </div>
          <div className="p-2.5 rounded-[8px] bg-[#E6A23C]/10 border border-[#E6A23C]/30 text-[11px] text-[#9A6700]">
            <strong>Concern flag:</strong> 18 months tenure at current startup. Assess readiness to transition before offer stage.
          </div>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Human Approval Gate',
      badge: 'Stage 04 • Human Judgment',
      tagline: 'The Full-Stack AI Firm: Humans on High-Stakes Decisions',
      description:
        'TalentOrbit halts and requests human judgment. Review the top ranked candidates in the web dashboard and approve or reject with one click before any outreach is sent.',
      icon: UserCheck,
      isGate: true,
      mockUi: (
        <div className="rounded-[12px] border-2 border-[#E6A23C]/50 bg-white p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold text-[#172337] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#E6A23C]" />
              Dashboard Approval Gate
            </div>
            <span className="bg-[#E6A23C]/15 text-[#9A6700] text-[10px] font-semibold px-2 py-0.5 rounded-md">
              HUMAN JUDGMENT
            </span>
          </div>
          <p className="text-xs text-[#64748B] mb-3">
            Top 5 shortlisted candidates ready for founder review. Approve first batch outreach?
          </p>
          <div className="flex items-center gap-2">
            <span className="flex-1 text-center py-2 px-3 rounded-[8px] bg-[#101D32] text-white font-semibold text-xs">
              Approve Shortlist (5)
            </span>
            <span className="py-2 px-3 rounded-[8px] bg-[#F5F7FA] text-[#172337] text-xs font-medium border border-[#E5EAF0]">
              Edit Spec
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Hyper-Personalized Outreach',
      badge: 'Stage 05 • Autonomous',
      tagline: 'Engineer-to-Engineer Drafting (Demo Safe)',
      description:
        "Drafts tailored, compelling outreach that cites the engineer's specific open source contributions and projects, combined with your startup's recent funding and growth signals.",
      icon: Mail,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2 mb-2.5 text-xs">
            <span className="text-[#101D32] font-mono font-medium">outreach_agent.draft</span>
            <span className="text-[10px] bg-[#C6F36B]/40 text-[#101D32] px-2 py-0.5 rounded-md font-mono font-semibold">
              DEMO SAFE ON
            </span>
          </div>
          <div className="text-xs space-y-1">
            <div className="text-[#172337] font-medium">Subject: Building AI agents at Nexus / Elena x Nexus</div>
            <p className="text-[#64748B] text-[11px] leading-relaxed pt-1">
              &ldquo;Elena, saw your multi-agent architecture work at AgentCraft—impressed by your low-latency orchestration. We just closed our Series A...&rdquo;
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 6,
      title: 'Intelligent Follow-Up',
      badge: 'Stage 06 • Autonomous',
      tagline: 'Native Cron Timer & State Engine',
      description:
        'Monitors candidate responses automatically. If no response occurs in 72 hours, a polite, contextual bump is dispatched without human intervention.',
      icon: Clock,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-2 mb-2.5 text-xs">
            <span className="text-[#101D32] font-mono font-medium">cron.wait_timer(72h)</span>
            <span className="text-[#269B69] font-mono font-semibold text-[10px]">STATE: SENT</span>
          </div>
          <div className="flex items-center gap-3 py-1">
            <div className="h-9 w-9 rounded-[10px] bg-[#101D32] text-[#C6F36B] flex items-center justify-center font-mono font-semibold text-xs">
              3d
            </div>
            <div className="text-xs">
              <div className="font-semibold text-[#172337]">Auto-Follow-up Scheduled</div>
              <div className="text-[#64748B] text-[11px]">
                Triggers bump email if no candidate response by Thursday 10:00 AM
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 7,
      title: 'Shortlist Delivered',
      badge: 'Stage 07 • Outcome',
      tagline: 'Warm, Interested Candidates on Founder Calendars',
      description:
        'Delivers vetted, interested talent directly to your interview pipeline. Complete transcripts, reasoning records, and recruiter-grade compensation benchmarks included.',
      icon: CheckCircle2,
      mockUi: (
        <div className="rounded-[12px] border border-[#E5EAF0] bg-[#101D32] text-white p-5 shadow-sm text-center">
          <div className="inline-flex h-10 w-10 rounded-[10px] bg-[#C6F36B] text-[#101D32] items-center justify-center mb-2.5">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-white">3 Qualified Founder Chats Booked</div>
          <p className="text-xs text-slate-300 mt-1">
            Average time from brief to booked conversation: 48 hours.
          </p>
          <div className="mt-3 text-xs font-mono text-[#C6F36B] font-semibold">
            Save $25k+ Headhunter Fees • Zero Busywork
          </div>
        </div>
      ),
    },
  ];

  return (
    <div ref={containerRef} className="relative py-16 px-4 max-w-6xl mx-auto">
      {/* Central Pipeline Line that draws itself on scroll */}
      <div className="absolute left-6 md:left-1/2 top-0 bottom-0 -translate-x-1/2 w-8 pointer-events-none z-10 flex flex-col items-center">
        <div className="absolute top-20 bottom-20 w-[2px] bg-[#E5EAF0] rounded-full" />
        <motion.div
          style={{ scaleY: smoothProgress, transformOrigin: 'top' }}
          className="absolute top-20 bottom-20 w-[3px] bg-[#C6F36B] rounded-full"
        />
      </div>

      <div className="space-y-20 md:space-y-24 pt-8">
        {stages.map((stage, idx) => {
          const isEven = idx % 2 === 0;
          const Icon = stage.icon;

          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className={`relative flex flex-col md:flex-row items-center gap-8 md:gap-16 ${
                isEven ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Central Node */}
              <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
                <div
                  className={`h-10 w-10 rounded-[10px] border flex items-center justify-center shadow-sm ${
                    stage.isGate
                      ? 'bg-[#E6A23C] border-[#E6A23C] text-white'
                      : 'bg-[#101D32] border-[#172944] text-[#C6F36B]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              {/* Text content side */}
              <div className="w-full md:w-1/2 pl-14 md:pl-0 text-left">
                <div
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium mb-2.5 ${
                    stage.isGate
                      ? 'bg-[#E6A23C]/15 text-[#9A6700] border border-[#E6A23C]/30'
                      : 'bg-white text-[#101D32] border border-[#E5EAF0]'
                  }`}
                >
                  <span>{stage.badge}</span>
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-[#172337] tracking-tight mb-1">
                  {stage.title}
                </h3>
                <h4 className="text-xs font-semibold text-[#101D32] mb-2.5">{stage.tagline}</h4>
                <p className="text-[#64748B] text-[13px] leading-relaxed mb-3">{stage.description}</p>
                <div className="flex items-center gap-2 text-[11px] text-[#94A3B8] font-mono">
                  <span>Phase 0{stage.id}</span>
                  <span>•</span>
                  <span className="text-[#64748B]">Next.js &amp; Crustdata Verified</span>
                </div>
              </div>

              {/* Mock UI snippet side */}
              <div className="w-full md:w-1/2 pl-14 md:pl-0">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-md mx-auto"
                >
                  {stage.mockUi}
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
