'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Building2,
  UserCheck,
  Lock,
  Mail,
  BadgeCheck,
  ArrowRight,
  Sparkles,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

const DEMO_COMPANIES = [
  {
    companyName: 'Linear',
    companyDomain: 'linear.app',
    empId: 'HR-LIN-01',
    password: 'Linear@2026',
    hrName: 'Maya Lin (HR Lead)',
  },
  {
    companyName: 'Vercel',
    companyDomain: 'vercel.com',
    empId: 'HR-VER-01',
    password: 'Vercel@2026',
    hrName: 'Jordan Vance (Talent Partner)',
  },
  {
    companyName: 'Scale AI',
    companyDomain: 'scale.com',
    empId: 'HR-SCL-01',
    password: 'Scale@2026',
    hrName: 'Elena Chen (Recruiting Lead)',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          router.replace('/brief');
        }
      })
      .catch(() => {});
  }, [router]);

  // Login fields
  const [companyDomain, setCompanyDomain] = useState('linear.app');
  const [empId, setEmpId] = useState('HR-LIN-01');
  const [loginPassword, setLoginPassword] = useState('Linear@2026');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Register fields
  const [regFullName, setRegFullName] = useState('');
  const [regGender, setRegGender] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regEmpId, setRegEmpId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  const handleQuickFill = (c: (typeof DEMO_COMPANIES)[number]) => {
    setMode('login');
    setCompanyDomain(c.companyDomain);
    setEmpId(c.empId);
    setLoginPassword(c.password);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyDomain, empId, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }
      window.location.href = '/brief';
    } catch {
      setError('Network error while logging in.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regFullName || undefined,
          gender: regGender || undefined,
          companyName,
          email: regEmail,
          empId: regEmpId || undefined,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }
      window.location.href = '/brief';
    } catch {
      setError('Network error while registering.');
      setLoading(false);
    }
  };

  const inputClass =
    'w-full mt-1 p-2.5 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#101D32] focus:ring-2 focus:ring-[#C6F36B]/50 transition-all';

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-12 px-4 sm:px-6 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold bg-white text-[#101D32] border border-[#E5EAF0] mb-3">
          <Building2 className="h-3.5 w-3.5 text-[#101D32]" />
          COMPANY &amp; HR MEDIATOR PORTAL
        </div>
        <h1 className="text-3xl font-semibold text-[#172337] tracking-tight">
          Company HR Sign In &amp; Registration
        </h1>
        <p className="text-[#64748B] text-sm max-w-xl mx-auto mt-2">
          Companies register on TalentOrbit so their HR mediator can post role briefs, review AI-vetted shortlists, and dispatch candidate outreach.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Login / Register Form */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-5"
        >
          {/* Tabs */}
          <div className="flex rounded-[10px] bg-[#F5F7FA] p-1 border border-[#E5EAF0]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 rounded-[8px] text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-[#101D32] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172337]'
              }`}
            >
              HR Mediator Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 rounded-[8px] text-xs font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-[#101D32] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172337]'
              }`}
            >
              Register New Company / HR
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-[10px] bg-[#DC6262]/10 border border-[#DC6262]/30 text-[#DC6262] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#101D32]" />
                  Company Domain
                </label>
                <input
                  type="text"
                  required
                  value={companyDomain}
                  onChange={(e) => setCompanyDomain(e.target.value)}
                  placeholder="e.g. linear.app"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#101D32]" />
                  HR Employee ID
                </label>
                <input
                  type="text"
                  required
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  placeholder="e.g. HR-LIN-01"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#101D32]" />
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    type={showLoginPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter HR password"
                    className="w-full p-2.5 pr-10 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] focus:ring-2 focus:ring-[#C6F36B]/50 font-mono transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass(!showLoginPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172337] transition-colors"
                    aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-[10px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#C6F36B]" />
                <span>{loading ? 'Signing In...' : 'Sign In as HR Mediator'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-[#101D32]" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase">
                    Gender
                  </label>
                  <select
                    value={regGender}
                    onChange={(e) => setRegGender(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#101D32]" />
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Robotics"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#101D32]" />
                  HR Work Email (sets Company Domain)
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="e.g. sarah@acmerobotics.ai"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#64748B]" />
                  Employee ID (optional — auto-generated if blank)
                </label>
                <input
                  type="text"
                  value={regEmpId}
                  onChange={(e) => setRegEmpId(e.target.value)}
                  placeholder="e.g. HR-ACM-01"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#64748B] uppercase flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#101D32]" />
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    type={showRegPass ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create any password"
                    className="w-full p-2.5 pr-10 rounded-[10px] border border-[#E5EAF0] bg-[#F5F7FA] text-[13px] text-[#172337] focus:outline-none focus:bg-white focus:border-[#101D32] focus:ring-2 focus:ring-[#C6F36B]/50 font-mono transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPass(!showRegPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172337] transition-colors"
                    aria-label={showRegPass ? 'Hide password' : 'Show password'}
                  >
                    {showRegPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-[10px] bg-[#101D32] hover:bg-[#172944] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#C6F36B]" />
                <span>{loading ? 'Registering Company...' : 'Register Company & HR Account'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </motion.div>

        {/* Right: 3 Pre-Seeded Companies in Supabase */}
        <div className="lg:col-span-5 rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-3">
            <h2 className="text-xs font-semibold text-[#172337] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#101D32]" />
              3 Seeded Demo Companies
            </h2>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#269B69]/10 text-[#269B69]">
              SUPABASE SEEDED
            </span>
          </div>

          <p className="text-xs text-[#64748B]">
            Click any company HR card below to prefill their Supabase-backed credentials:
          </p>

          <div className="space-y-2.5">
            {DEMO_COMPANIES.map((c) => {
              const selected = mode === 'login' && companyDomain === c.companyDomain && empId === c.empId;
              return (
                <button
                  key={c.empId}
                  type="button"
                  onClick={() => handleQuickFill(c)}
                  className={`w-full text-left p-3.5 rounded-[10px] border transition-all space-y-1 ${
                    selected
                      ? 'bg-[#101D32] text-white border-[#101D32] ring-2 ring-[#C6F36B]'
                      : 'bg-[#F5F7FA] hover:bg-white border-[#E5EAF0] hover:border-[#101D32]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${selected ? 'text-white' : 'text-[#172337]'}`}>
                      {c.companyName}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md ${
                        selected
                          ? 'bg-[#C6F36B] text-[#101D32]'
                          : 'bg-white text-[#101D32] border border-[#E5EAF0]'
                      }`}
                    >
                      {c.empId}
                    </span>
                  </div>
                  <div className={`text-[11px] ${selected ? 'text-slate-300' : 'text-[#64748B]'}`}>
                    {c.hrName}
                  </div>
                  <div className={`text-[11px] font-mono pt-1 ${selected ? 'text-slate-200' : 'text-[#64748B]'}`}>
                    Domain: <span className={selected ? 'text-[#C6F36B]' : 'text-[#172337] font-medium'}>{c.companyDomain}</span> • Pass:{' '}
                    <span className={selected ? 'text-[#C6F36B]' : 'text-[#172337] font-medium'}>{c.password}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
