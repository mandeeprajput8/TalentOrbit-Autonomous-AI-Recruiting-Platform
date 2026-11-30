'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AgentStatus } from '@/lib/types';

export interface AgentNodeState {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  icon: any;
  metric?: string;
}

interface AgentFlowDiagramProps {
  agents: AgentNodeState[];
  activeStepIndex: number;
}

export function AgentFlowDiagram({ agents, activeStepIndex }: AgentFlowDiagramProps) {
  const getStatusBadge = (status: AgentStatus) => {
    switch (status) {
      case 'working':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#C6F36B] text-[#101D32]">
            <Loader2 className="h-2.5 w-2.5 animate-spin" /> WORKING
          </span>
        );
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#269B69]/20 text-[#6EE7B7] border border-[#269B69]/40">
            <CheckCircle className="h-2.5 w-2.5" /> DONE
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#E6A23C]/20 text-[#FCD34D] border border-[#E6A23C]/40">
            <AlertCircle className="h-2.5 w-2.5" /> HUMAN GATE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#0B1424] text-slate-400 border border-white/10">
            IDLE
          </span>
        );
    }
  };

  return (
    <div className="relative w-full rounded-[14px] border border-[#172944] bg-[#101D32] p-6 shadow-sm overflow-hidden text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 border-b border-white/10 pb-3.5 relative z-10">
        <div>
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#C6F36B] animate-pulse" />
            Autonomous Agent Orchestration Graph
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            TalentOrbit Operations Engine • Crustdata Real-Time Pipeline
          </p>
        </div>
        <div className="text-xs font-mono text-[#C6F36B] bg-[#0B1424] px-3 py-1.5 rounded-[8px] border border-white/10 tabular-nums self-start sm:self-auto">
          Stage {activeStepIndex + 1} of {agents.length} Active
        </div>
      </div>

      {/* Nodes and Flow Lines Container */}
      <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {agents.map((agent, index) => {
          const Icon = agent.icon;
          const isCurrent = index === activeStepIndex;
          const isDone = agent.status === 'done';
          const isWorking = agent.status === 'working';
          const isGate = agent.status === 'waiting_approval';

          return (
            <motion.div
              key={agent.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`relative rounded-[12px] p-3.5 border transition-colors duration-200 ${
                isWorking || isCurrent
                  ? 'bg-[#172944] border-[#C6F36B]'
                  : isGate
                  ? 'bg-[#172944] border-[#E6A23C]'
                  : isDone
                  ? 'bg-[#172944]/70 border-[#269B69]/50'
                  : 'bg-[#0B1424]/70 border-white/10 opacity-75'
              }`}
            >
              {/* Connector line on larger screens */}
              {index < agents.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-3 h-[2px] bg-white/15 z-0">
                  {isCurrent && (
                    <motion.div
                      className="h-2 w-2 rounded-full bg-[#C6F36B] absolute -top-[3px]"
                      animate={{ x: [0, 10] }}
                      transition={{ duration: 0.75, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </div>
              )}

              <div className="flex items-center justify-between mb-2.5">
                <div
                  className={`p-1.5 rounded-[8px] ${
                    isWorking || isCurrent
                      ? 'bg-[#C6F36B]/15 text-[#C6F36B]'
                      : isGate
                      ? 'bg-[#E6A23C]/15 text-[#FCD34D]'
                      : isDone
                      ? 'bg-[#269B69]/20 text-[#6EE7B7]'
                      : 'bg-white/5 text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {getStatusBadge(agent.status)}
              </div>

              <div className="text-xs font-semibold text-white truncate" title={agent.name}>
                {agent.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate mb-2.5">
                {agent.role}
              </div>

              {agent.metric && (
                <div className="text-[10px] font-mono text-slate-200 bg-[#0B1424] px-2 py-1 rounded-[6px] border border-white/10 truncate tabular-nums">
                  {agent.metric}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
