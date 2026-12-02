import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "../contexts/ThemeContext";
import { UserCheck, MessageSquare, Bell, Sun, Moon } from "lucide-react";

export const VisitorHeader: React.FC = () => {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-amber-500/20 bg-[#090a0f]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 items-center space-x-2.5 sm:space-x-3 group">
          <span className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full border border-amber-400/60 bg-gradient-to-tr from-amber-600/30 to-amber-300/10 flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.25)] group-hover:border-amber-400 transition-colors">
            <span className="font-cinzel text-[11px] sm:text-xs font-bold text-amber-400 tracking-tight">M&amp;G</span>
          </span>
          <div className="min-w-0 flex flex-col">
            <span className="font-cinzel text-[15px] sm:text-xl tracking-[0.08em] sm:tracking-wider font-extrabold text-white group-hover:text-amber-300 transition-colors truncate">
              Meet &amp; Greet
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-amber-400/80 font-mono">
              CELEBRITY EXPERIENCES
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          <Link
            href="/verify-card"
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-amber-500/30 hover:border-amber-400 text-xs text-neutral-300 hover:text-amber-300 transition-all font-medium"
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Fan Card Check</span>
          </Link>
          <Link
            href="/status"
            aria-label="Track Application"
            title="Track Application"
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-full border border-neutral-700 hover:border-neutral-500 text-xs text-neutral-300 transition-all font-medium"
          >
            <MessageSquare className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden sm:inline">Track Application</span>
        </Link>
  <div className="relative">
    <button
      type="button"
      onClick={() => { setNotifOpen((v) => !v); setHasUnread(false); }}
      aria-label="Notifications"
      title="Notifications"
      className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-neutral-700 hover:border-amber-400 flex items-center justify-center text-neutral-300 hover:text-amber-300 transition-all"
    >
      <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
      {hasUnread && (
        <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 rounded-full bg-amber-400" />
      )}
    </button>
    {notifOpen && (
      <div className="absolute right-0 top-12 w-72 max-w-[80vw] rounded-xl border border-neutral-800 bg-[#10121a] shadow-2xl p-4 z-50">
        <p className="text-sm font-semibold text-white mb-1">Notifications</p>
        <p className="text-xs text-neutral-400 leading-relaxed mb-3">No new notifications yet.</p>
        <Link href="/status" onClick={() => setNotifOpen(false)} className="text-xs font-medium text-amber-400 hover:text-amber-300">
          Track your application →
        </Link>
      </div>
    )}
  </div>
  <button
    type="button"
    onClick={toggleTheme}
    aria-label="Switch between dark and light mode"
    title="Switch between dark and light mode"
    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-neutral-700 hover:border-amber-400 flex items-center justify-center text-neutral-300 hover:text-amber-300 transition-all"
  >
    {theme === "dark" ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
  </button>
        </nav>
      </div>
    </header>
  );
};

export const VisitorFooter: React.FC = () => {
  return (
    <footer className="border-t border-neutral-800/80 bg-[#08090d] py-12 px-4 sm:px-6 lg:px-8 text-neutral-400 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start space-y-2">
          <div className="flex items-center space-x-2">
            <span className="font-cinzel text-base font-bold text-white tracking-wider">CELEBRITY MEET</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded">
              OFFICIAL PROTOCOL
            </span>
          </div>
          <p className="max-w-md text-neutral-400 text-center md:text-left leading-relaxed">
            The premier platform for legitimate celebrity &amp; fan meet-and-greet applications and official Fan Card governance.
            All talent listings are demonstration representations unless authenticated under contract.
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end space-y-2 text-neutral-500">
          <div className="flex space-x-6 text-neutral-400">
            <Link href="/" className="hover:text-amber-400 transition-colors">Home</Link>
            <Link href="/verify-card" className="hover:text-amber-400 transition-colors">Fan Card Registry</Link>
            <Link href="/status" className="hover:text-amber-400 transition-colors">Application Tracker</Link>
          </div>
          <p>© {new Date().getFullYear()} CELEBRITY MEET. All rights reserved. Professional entertainment experiences.</p>
        </div>
      </div>
    </footer>
  );
};
