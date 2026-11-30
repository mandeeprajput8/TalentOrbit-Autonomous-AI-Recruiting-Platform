import React from 'react';
import { Hero } from '@/components/landing/Hero';
import { GlowingPipeline } from '@/components/animations/GlowingPipeline';
import { RecruiterComparison } from '@/components/landing/RecruiterComparison';
import { Footer } from '@/components/landing/Footer';
import Link from 'next/link';
import { Play, ArrowRight, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#F5F7FA] text-[#172337] overflow-hidden">
      {/* 1. Deep Navy Hero Section */}
      <Hero />

      {/* 2. Scroll-Drawn Recruitment Pipeline Section */}
      <section className="relative py-16 bg-[#F5F7FA]">
        <div className="max-w-4xl mx-auto text-center px-4 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold bg-white text-[#101D32] border border-[#E5EAF0] mb-3">
            <Sparkles className="h-3.5 w-3.5 text-[#269B69]" />
            END-TO-END AUTONOMOUS ARCHITECTURE
          </div>
          <h2 className="text-2xl sm:text-4xl font-semibold text-[#172337] tracking-tight">
            The Autonomous Recruiting Pipeline
          </h2>
          <p className="text-[#64748B] text-sm sm:text-base max-w-xl mx-auto mt-3">
            Scroll down to follow the autonomous pipeline. Every recruiting step is executed by dedicated agents—halting only when human judgment is needed.
          </p>
        </div>

        <GlowingPipeline />
      </section>

      {/* 3. Recruiter Comparison Section */}
      <RecruiterComparison />

      {/* 4. Pre-Footer Call-to-Action Banner */}
      <section className="py-16 px-4 text-center relative z-10">
        <div className="max-w-4xl mx-auto p-10 rounded-[14px] bg-[#101D32] text-white border border-[#172944] shadow-sm">
          <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-3">
            Ready to hire top engineering talent on autopilot?
          </h3>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-7">
            Experience the full-stack AI recruiting firm in action with our pre-loaded interactive demo brief.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/demo"
              className="px-7 py-3.5 rounded-[12px] bg-[#C6F36B] hover:bg-[#B4E65B] text-[#101D32] font-semibold text-sm flex items-center gap-2 group transition-colors"
            >
              <Play className="h-4 w-4 fill-[#101D32]" />
              <span>Launch 3-Minute Live Demo</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="px-6 py-3.5 rounded-[12px] bg-[#172944] hover:bg-[#1e3557] text-white font-semibold text-sm border border-white/15 transition-colors"
            >
              Company / HR Portal
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Deep Navy Footer */}
      <Footer />
    </div>
  );
}
