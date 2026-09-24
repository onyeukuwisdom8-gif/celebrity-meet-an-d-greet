import React from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { ArrowRight, Sparkles, Shield, UserCheck } from "lucide-react";

export default function ApplyEntry() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 flex items-center justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8 relative">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 max-w-xl w-full text-center">
          <div className="inline-flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 mb-5 sm:mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-widest text-amber-300 font-mono">
              Step 1 of Protocol
            </span>
          </div>

          <h1 className="font-cinzel text-3xl sm:text-5xl font-black text-white tracking-tight mb-3 sm:mb-4">
            CELEBRITY MEET
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base max-w-md mx-auto mb-7 sm:mb-10 leading-relaxed">
            Welcome to the official entry portal. Access to all VIP and talent engagements requires validated attendee vetting.
          </p>

          {/* Card containing the prominent CTA */}
          <div className="card-luxury p-5 sm:p-10 rounded-2xl border border-amber-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.6)] flex flex-col items-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mb-5 sm:mb-6">
              <UserCheck className="w-7 h-7 text-amber-400" />
            </div>

            <h2 className="font-cinzel text-lg sm:text-2xl font-bold text-white mb-2">
              Official Engagement Desk
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mb-6 sm:mb-8 max-w-sm text-center leading-relaxed">
              Please click below to begin your personalized Meet and Greet application process.
            </p>

            {/* Exact required CTA: APPLY FOR MEET AND GREET */}
            <button
              onClick={() => setLocation("/apply/email")}
              className="btn-gold w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl flex items-center justify-center space-x-2 sm:space-x-3 text-sm sm:text-lg font-bold tracking-wide cursor-pointer group"
            >
              <span>APPLY FOR MEET AND GREET</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>

            <div className="mt-5 sm:mt-6 flex items-start justify-center space-x-2 text-[11px] sm:text-xs text-neutral-500 font-mono text-center leading-relaxed">
              <Shield className="w-3.5 h-3.5 text-neutral-400" />
              <span>Next: Email verification & attendee profile lookup</span>
            </div>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
