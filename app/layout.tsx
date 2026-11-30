import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { NavAuthBadge } from '@/components/layout/NavAuthBadge';
import { NavbarLinks } from '@/components/layout/NavbarLinks';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TalentOrbit | Autonomous AI Recruiting Operations',
  description:
    'An autonomous agent-run recruiting firm for startups. Sources candidates via Crustdata, scores with Gemini, drafts personalized outreach, with human judgment in the loop.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#F5F7FA] text-[#172337] flex flex-col font-sans antialiased selection:bg-[#C6F36B] selection:text-[#101D32]">
        {/* Persistent Top Navbar */}
        <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#101D32] text-white">
          <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-7">
              <Link href="/" className="flex items-center gap-2.5 group">
                <img
                  src="/logo.png"
                  alt="TalentOrbit Logo"
                  className="h-8 w-auto rounded-md object-contain"
                />
                <span className="text-lg font-semibold tracking-tight text-white">
                  TalentOrbit
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#172944] border border-white/10 text-[#C6F36B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6F36B]" />
                  AI Firm
                </span>
              </Link>

              <NavbarLinks />
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />
              <NavAuthBadge />
              <Link
                href="/demo"
                className="px-3.5 py-2 rounded-[10px] bg-[#C6F36B] hover:bg-[#B4E65B] text-[#101D32] font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Play className="h-3 w-3 fill-[#101D32]" />
                <span>Run Live Demo</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
