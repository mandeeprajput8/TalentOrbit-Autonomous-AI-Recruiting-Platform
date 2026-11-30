'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  ShieldCheck, 
  Plus, 
  RotateCcw, 
  Sparkles, 
  ExternalLink,
  SlidersHorizontal 
} from 'lucide-react';
import { JobBrief } from '@/lib/types';

interface PipelineHeaderProps {
  brief: JobBrief;
  demoMode: boolean;
  onToggleDemoMode: () => void;
  onResetDemo: () => void;
}

export function PipelineHeader({
  brief,
  demoMode,
  onToggleDemoMode,
  onResetDemo
}: PipelineHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-6 rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl shadow-2xl mb-8">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-950/70 border border-violet-500/40 text-violet-300 text-xs font-mono font-medium">
            <Briefcase className="h-3.5 w-3.5" />
            Active Role
          </span>
          <span className="text-zinc-500">•</span>
          <span className="text-xs text-zinc-400 font-mono">
            ID: {brief.id}
          </span>
          <span className="text-zinc-500">•</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
            Crustdata Active
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          {brief.title}
          <span className="text-sm font-normal text-zinc-400 font-sans">
            at <strong className="text-white">{brief.companyName}</strong>
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mt-1 line-clamp-1">
          {brief.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        {/* Demo Mode Toggle */}
        <button
          onClick={onToggleDemoMode}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono font-medium border transition-all ${
            demoMode 
              ? 'bg-cyan-950/50 border-cyan-500/50 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
              : 'bg-zinc-900 border-zinc-700 text-zinc-400'
          }`}
          title="Safe Demo Mode protects real candidates and routes emails to test inbox"
        >
          <ShieldCheck className={`h-4 w-4 ${demoMode ? 'text-cyan-400' : 'text-zinc-500'}`} />
          <span>Demo Safety: <strong>{demoMode ? 'ON (Test Inbox)' : 'OFF (Live)'}</strong></span>
        </button>

        {/* Reset Demo State */}
        <button
          onClick={onResetDemo}
          className="p-2 sm:px-3 sm:py-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-medium flex items-center gap-1.5 transition-all"
          title="Reset to fresh demo state"
        >
          <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {/* New Job Brief CTA */}
        <Link
          href="/brief"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-semibold text-xs shadow-lg shadow-violet-900/30 flex items-center gap-1.5 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Brief</span>
        </Link>
      </div>
    </div>
  );
}
