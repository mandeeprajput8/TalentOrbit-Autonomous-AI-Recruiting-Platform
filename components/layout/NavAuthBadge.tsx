'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, LogOut, LogIn } from 'lucide-react';
import type { HRSession } from '@/lib/auth';

export function NavAuthBadge() {
  const [user, setUser] = useState<HRSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.user) setUser(d.user);
      })
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.href = '/login';
  };

  if (!checked) return null;

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/brief"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#172944] border border-white/15 text-xs font-medium text-white hover:border-[#C6F36B]/50 transition-colors"
          title={`${user.fullName} (${user.email})`}
        >
          <Building2 className="h-3.5 w-3.5 text-[#C6F36B]" />
          <span className="font-mono">{user.empId}</span>
          <span className="text-slate-400">@</span>
          <span className="text-[#C6F36B] font-semibold">{user.companyName}</span>
        </Link>
        <button
          onClick={handleLogout}
          className="p-2 rounded-[10px] bg-[#172944] hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="px-3 py-2 rounded-[10px] bg-[#172944] hover:bg-[#1e3557] text-slate-100 border border-white/15 text-xs font-medium flex items-center gap-1.5 transition-colors"
    >
      <LogIn className="h-3.5 w-3.5 text-[#C6F36B]" />
      <span>HR Login</span>
    </Link>
  );
}
