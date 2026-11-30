import React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#101D32] text-white py-12 px-4 relative z-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <img
              src="/logo.png"
              alt="TalentOrbit Logo"
              className="h-7 w-auto rounded-md object-contain"
            />
            <span className="text-base font-semibold text-white tracking-tight">TalentOrbit</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#172944] text-[#C6F36B] border border-white/10">
              v1.0 • AI Recruiting
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
            The full-stack AI firm for startup recruiting. Autonomous talent discovery, scoring, and follow-ups with human judgment in the loop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300">
          <Link href="/demo" className="hover:text-[#C6F36B] transition-colors">
            Run Live Demo
          </Link>
          <Link href="/login" className="hover:text-[#C6F36B] transition-colors">
            Company / HR Login
          </Link>
          <a
            href="https://crustdata.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#C6F36B] transition-colors"
          >
            Crustdata API
          </a>
        </div>
      </div>

      {/* Mandatory Privacy & Responsible AI Notice */}
      <div className="max-w-6xl mx-auto pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#C6F36B] flex-shrink-0" />
          <span>
            <strong className="text-slate-200">Responsible AI &amp; Privacy Policy:</strong> TalentOrbit queries candidate and company signals strictly via the official Crustdata API. No private data is scraped. Information is stored solely to evaluate recruitment qualifications and is never sold.
          </span>
        </div>
        <div className="font-mono text-[11px] text-slate-400 flex-shrink-0">
          © 2026 TalentOrbit
        </div>
      </div>
    </footer>
  );
}
