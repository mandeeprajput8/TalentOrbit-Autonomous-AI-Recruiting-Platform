'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Play, Mail, FileText, Lock } from 'lucide-react';

export function NavbarLinks() {
  const [isHR, setIsHR] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) setIsHR(true);
      })
      .catch(() => {});
  }, []);

  const linkClass = (href: string) => {
    const active = pathname === href;
    return `px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-1.5 ${
      active
        ? 'text-[#C6F36B] bg-[#172944]'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;
  };

  return (
    <nav className="hidden md:flex items-center gap-2">
      <Link href="/" className={linkClass('/')}>
        Architecture
      </Link>
      <Link href="/demo" className={linkClass('/demo')}>
        <Play className="h-3 w-3 fill-current" />
        Live Demo
      </Link>
      <Link href="/brief" className={linkClass('/brief')}>
        <FileText className="h-3.5 w-3.5" />
        Job Brief Intake
        {!isHR && <Lock className="h-3 w-3 text-[#E6A23C]" />}
      </Link>
      <Link href="/emails" className={linkClass('/emails')}>
        <Mail className="h-3.5 w-3.5" />
        Emails
        {!isHR && <Lock className="h-3 w-3 text-[#E6A23C]" />}
      </Link>
    </nav>
  );
}
