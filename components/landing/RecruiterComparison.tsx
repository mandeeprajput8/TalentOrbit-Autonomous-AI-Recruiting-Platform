'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Zap, Clock, DollarSign, Brain, Users } from 'lucide-react';

export function RecruiterComparison() {
  const comparisons = [
    {
      metric: 'Agency Commission Fee',
      traditional: '$25,000 – $40,000 (25% base)',
      traditionalBar: 90,
      talentOrbit: 'Flat $499 / hire (or SaaS)',
      talentOrbitBar: 10,
      icon: DollarSign,
      note: 'Save 95%+ of typical headhunter placement fees.',
    },
    {
      metric: 'Time to First Shortlist',
      traditional: '21 – 45 days',
      traditionalBar: 85,
      talentOrbit: '48 hours autonomous',
      talentOrbitBar: 15,
      icon: Clock,
      note: 'Crustdata real-time search processes 100+ profiles in seconds.',
    },
    {
      metric: 'Outreach Personalization',
      traditional: 'Generic LinkedIn InMail spam',
      traditionalBar: 30,
      talentOrbit: 'Deep engineer-to-engineer hooks',
      talentOrbitBar: 95,
      icon: Brain,
      note: 'LLM analyzes actual repos, tech stacks, and company funding momentum.',
    },
    {
      metric: 'Human Effort Required',
      traditional: '15+ hours vetting resume stacks',
      traditionalBar: 80,
      talentOrbit: '10 minutes (One-tap Judgment Gate)',
      talentOrbitBar: 12,
      icon: Users,
      note: 'Humans only review the final shortlist & approve outreach batch.',
    },
  ];

  return (
    <section className="py-20 px-4 max-w-5xl mx-auto relative z-10">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold bg-white text-[#101D32] border border-[#E5EAF0] mb-3">
          <Zap className="h-3.5 w-3.5 text-[#269B69]" />
          UNIT ECONOMICS &amp; SPEED COMPARISON
        </div>
        <h2 className="text-2xl sm:text-4xl font-semibold text-[#172337] tracking-tight">
          Traditional Agency vs. <span className="text-[#101D32] underline decoration-[#C6F36B] decoration-4 underline-offset-4">TalentOrbit</span>
        </h2>
        <p className="text-[#64748B] text-sm max-w-xl mx-auto mt-3">
          See why tech startups are replacing legacy staffing agencies with autonomous, full-stack AI firms.
        </p>
      </div>

      <div className="space-y-4">
        {comparisons.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-[12px] border border-[#E5EAF0] bg-white p-5 shadow-sm hover:border-[#CBD5E1] transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-[10px] bg-[#101D32] text-[#C6F36B]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#172337]">{c.metric}</h3>
                  <div className="text-xs text-[#64748B]">{c.note}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Traditional Agency side */}
                <div className="p-3.5 rounded-[10px] bg-[#F5F7FA] border border-[#E5EAF0]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-[#64748B] font-medium flex items-center gap-1.5">
                      <X className="h-3.5 w-3.5 text-[#DC6262]" /> Traditional Headhunter
                    </span>
                    <span className="text-[#172337] font-medium">{c.traditional}</span>
                  </div>
                  <div className="h-2 w-full bg-[#E5EAF0] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${c.traditionalBar}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.15 }}
                      className="h-full bg-[#94A3B8] rounded-full"
                    />
                  </div>
                </div>

                {/* TalentOrbit AI Firm side */}
                <div className="p-3.5 rounded-[10px] bg-[#101D32] text-white border border-[#172944]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-200 font-medium flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-[#C6F36B]" /> TalentOrbit Autonomous
                    </span>
                    <span className="text-[#C6F36B] font-semibold">{c.talentOrbit}</span>
                  </div>
                  <div className="h-2 w-full bg-[#172944] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${c.talentOrbitBar}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.15 }}
                      className="h-full bg-[#C6F36B] rounded-full"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
