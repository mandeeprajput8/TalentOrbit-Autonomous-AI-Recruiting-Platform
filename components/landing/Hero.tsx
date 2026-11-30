'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, ArrowRight, Terminal } from 'lucide-react';
import { NetworkCanvas } from '@/components/animations/NetworkCanvas';
import { CountUpNumber } from '@/components/animations/CountUpNumber';

export function Hero() {
  return (
    <section className="relative bg-[#101D32] text-white pt-20 pb-20 px-4 overflow-hidden border-b border-white/10">
      {/* Atmospheric slate & lime network canvas */}
      <NetworkCanvas />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Top operational badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[10px] text-[11px] font-medium bg-[#172944] border border-white/10 text-slate-200 mb-7"
        >
          <span className="h-2 w-2 rounded-full bg-[#C6F36B]" />
          <span>AUTONOMOUS RECRUITING OPERATIONS</span>
          <span className="text-slate-500">•</span>
          <span className="text-[#C6F36B] font-semibold">Crustdata + Gemini Powered</span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-white leading-[1.1] mb-6"
        >
          The recruiting firm that{' '}
          <span className="text-[#C6F36B]">never sleeps.</span>
        </motion.h1>

        {/* Subhead */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed mb-9"
        >
          Submit a job brief. TalentOrbit’s autonomous agents source talent on Crustdata,
          enrich work histories, score candidates with evidence-based reasoning, and run follow-ups.{' '}
          <strong className="text-white font-semibold">
            Humans only step in on the critical judgment approvals.
          </strong>
        </motion.p>

        {/* CTA Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14"
        >
          <Link
            href="/demo"
            className="w-full sm:w-auto px-7 py-3.5 rounded-[12px] bg-[#C6F36B] hover:bg-[#B4E65B] text-[#101D32] font-semibold text-sm transition-colors flex items-center justify-center gap-2 group shadow-sm"
          >
            <Play className="h-4 w-4 fill-[#101D32]" />
            <span>Run Live Demo</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto px-7 py-3.5 rounded-[12px] bg-[#172944] hover:bg-[#1e3557] text-white font-semibold text-sm border border-white/15 transition-colors flex items-center justify-center gap-2"
          >
            <Terminal className="h-4 w-4 text-[#C6F36B]" />
            <span>Company / HR Login</span>
          </Link>
        </motion.div>

        {/* Live Counters */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
        >
          {[
            { label: 'Profiles Sourced', value: 112, suffix: '+', sub: 'Crustdata verified' },
            { label: 'Avg Match Score', value: 92, suffix: '/100', sub: 'Evidence-based AI' },
            { label: 'Recruiter Cost Saved', value: 28500, prefix: '$', sub: 'Per engineering hire' },
            { label: 'Turnaround Time', value: 48, suffix: ' hrs', sub: 'Vs 45-day traditional' },
          ].map((stat, i) => (
            <div
              key={i}
              className="rounded-[12px] border border-white/10 bg-[#0B1424]/80 p-4 text-left hover:border-[#C6F36B]/40 transition-colors"
            >
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
                <CountUpNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="text-xs font-medium text-[#C6F36B] mt-1">{stat.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
