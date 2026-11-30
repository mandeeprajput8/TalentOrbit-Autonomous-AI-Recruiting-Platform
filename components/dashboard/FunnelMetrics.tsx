'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  BrainCircuit, 
  UserCheck, 
  Send, 
  MessageSquare, 
  TrendingUp, 
  DollarSign, 
  Clock 
} from 'lucide-react';
import { PipelineMetrics } from '@/lib/types';
import { CountUpNumber } from '@/components/animations/CountUpNumber';
import { formatCurrency } from '@/lib/utils';

interface FunnelMetricsProps {
  metrics: PipelineMetrics;
}

export function FunnelMetrics({ metrics }: FunnelMetricsProps) {
  const base = Math.max(metrics.totalSourced, 1);
  const toPct = (val: number) => (val === 0 ? 0 : Math.max(Math.round((val / base) * 100), 6));

  const funnelSteps = [
    { label: "Sourced (Crustdata)", count: metrics.totalSourced, pct: 100, color: "from-violet-600 to-indigo-600" },
    { label: "AI Scored", count: metrics.totalScored, pct: toPct(metrics.totalScored), color: "from-indigo-600 to-blue-600" },
    { label: "Approved (Founder Gate)", count: metrics.totalApproved, pct: toPct(metrics.totalApproved), color: "from-blue-600 to-cyan-500" },
    { label: "Outreach Contacted", count: metrics.totalContacted, pct: toPct(metrics.totalContacted), color: "from-cyan-500 to-teal-400" },
    { label: "Candidate Replied", count: metrics.totalReplied, pct: toPct(metrics.totalReplied), color: "from-teal-400 to-emerald-400" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Animated Recruiting Funnel */}
      <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Autonomous Conversion Funnel
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-500/30">
            {metrics.replyRatePct}% Reply Rate
          </span>
        </div>

        <div className="space-y-4">
          {funnelSteps.map((step, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">{step.label}</span>
                <span className="font-mono text-white font-bold">{step.count}</span>
              </div>
              <div className="h-3 w-full bg-zinc-900 rounded-full overflow-hidden p-0.5 border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${step.pct}%` }}
                  transition={{ duration: 0.8, delay: idx * 0.1, ease: "easeOut" }}
                  className={`h-full rounded-full bg-gradient-to-r ${step.color} shadow-sm`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ROI & Human Hours Saved Card */}
      <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-b from-violet-950/20 to-black/60 backdrop-blur-xl p-6 shadow-2xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Startup ROI & Velocity
            </h3>
          </div>

          <div className="space-y-5">
            <div>
              <div className="text-xs text-zinc-400">Headhunter Fee Saved</div>
              <div className="text-3xl font-extrabold text-emerald-400 font-mono tracking-tight mt-0.5">
                <CountUpNumber value={metrics.estimatedCostSavings} prefix="$" />
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Based on standard 25% agency fee on $200k salary
              </div>
            </div>

            <div>
              <div className="text-xs text-zinc-400">Founder Hours Saved</div>
              <div className="text-3xl font-extrabold text-cyan-400 font-mono tracking-tight mt-0.5">
                <CountUpNumber value={metrics.hoursSavedVsAgency} suffix=" hrs" />
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Zero manual sourcing, resume parsing, or follow-ups
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 mt-4 text-[11px] text-zinc-400 font-mono">
          ⚡ 100% Autonomous • Humans only on final judgment
        </div>
      </div>
    </div>
  );
}
