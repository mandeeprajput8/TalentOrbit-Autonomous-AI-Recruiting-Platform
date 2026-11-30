'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  Play, 
  RefreshCw,
  Search,
  BrainCircuit,
  UserCheck,
  Send,
  Clock,
  FileText
} from 'lucide-react';
import { ActivityLog } from '@/lib/types';
import { AgentFlowDiagram, AgentNodeState } from '@/components/animations/AgentFlowDiagram';
import { formatTimeAgo } from '@/lib/utils';

interface LiveAgentTrackerProps {
  logs: ActivityLog[];
  agents: AgentNodeState[];
  activeStep: number;
  isRunning: boolean;
  onRunSimulation: () => void;
}

export function LiveAgentTracker({
  logs,
  agents,
  activeStep,
  isRunning,
  onRunSimulation
}: LiveAgentTrackerProps) {
  const getLogIcon = (level: ActivityLog['level']) => {
    switch (level) {
      case 'success':
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />;
      case 'action_required':
        return <AlertTriangle className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 animate-bounce" />;
      case 'warning':
        return <AlertTriangle className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />;
      default:
        return <Info className="h-3.5 w-3.5 text-cyan-400 flex-shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Visual Agent Flow Diagram */}
      <AgentFlowDiagram agents={agents} activeStepIndex={activeStep} />

      {/* Real-time Streaming Activity Feed */}
      <div className="rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Live Agent Activity Stream
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping ml-1" />
          </div>

          <button
            onClick={onRunSimulation}
            disabled={isRunning}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
              isRunning 
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-violet-600/30 hover:bg-violet-600/50 text-violet-300 border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
            }`}
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Running Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-violet-300" />
                <span>Simulate Autonomous Run</span>
              </>
            )}
          </button>
        </div>

        {/* Streaming log items */}
        <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-2 font-mono text-xs scrollbar-thin">
          <AnimatePresence initial={false}>
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className={`p-2.5 rounded-lg border flex items-start gap-2.5 ${
                  log.level === 'action_required'
                    ? 'bg-amber-950/30 border-amber-500/40 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                    : 'bg-zinc-950/60 border-white/5 text-zinc-300'
                }`}
              >
                <div className="mt-0.5">{getLogIcon(log.level)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-zinc-500 font-mono">
                      [{log.agent}]
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {formatTimeAgo(log.timestamp)}
                    </span>
                  </div>
                  <div className="font-semibold text-white text-xs mt-0.5">
                    {log.message}
                  </div>
                  {log.detail && (
                    <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                      {log.detail}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
