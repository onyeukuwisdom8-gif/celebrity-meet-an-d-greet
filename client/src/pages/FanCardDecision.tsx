import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { ShieldCheck, PlusCircle, ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";

export default function FanCardDecision() {
  const [, setLocation] = useLocation();
  const { email } = useApplication();

  useEffect(() => {
    if (!email) {
      setLocation("/apply/email");
    }
  }, [email, setLocation]);

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative">
        <div className="relative z-10 max-w-3xl w-full">
          <button
            onClick={() => setLocation("/apply/email")}
            className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Change applicant email ({email})</span>
          </button>

          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] uppercase tracking-wider text-amber-300 font-mono">
                Eligibility Vetting Step
              </span>
            </div>
            <h1 className="font-cinzel text-3xl sm:text-4xl font-black text-white mb-3">
              Fan Card Status
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Every Meet & Greet booking requires an approved, active Fan Card. Please select whether you hold an official Fan Card ID or need to apply for membership.
            </p>
          </div>

          {/* Two Prominent Choices as Dedicated Responsive Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CHOICE 1: I NEED A FAN CARD */}
            <div className="card-luxury p-8 rounded-2xl flex flex-col justify-between border border-neutral-700 hover:border-amber-400 transition-all hover:shadow-[0_10px_35px_rgba(212,175,55,0.2)]">
              <div>
                <div className="w-12 h-12 rounded-xl bg-neutral-800 border border-neutral-600 flex items-center justify-center mb-6">
                  <PlusCircle className="w-6 h-6 text-amber-300" />
                </div>

                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                  New Applicants
                </span>
                <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-3">
                  I Need a Fan Card
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-6">
                  Select from Premium ($200), Standard ($500), VIP ($700), Elite ($1,023), or Royal ($1,200) tiers. Complete verification and submit payment for administrator review and official ID generation.
                </p>

                <ul className="text-xs text-neutral-300 space-y-2 mb-8 font-mono">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Choose from 5 Official Tiers</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Multi-currency conversion support</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setLocation("/fan-card/plans")}
                className="btn-gold w-full py-3.5 px-6 rounded-xl text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                I NEED A FAN CARD
              </button>
            </div>

            {/* CHOICE 2: I ALREADY HAVE A FAN CARD */}
            <div className="card-luxury p-8 rounded-2xl flex flex-col justify-between border border-amber-500/30 hover:border-amber-400 transition-all hover:shadow-[0_10px_35px_rgba(212,175,55,0.2)]">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6 text-amber-400" />
                </div>

                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 block mb-1">
                  Existing Members
                </span>
                <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-3">
                  I Already Have a Fan Card
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-6">
                  Enter your official administrator-issued Fan Card ID and matching email to authenticate eligibility and skip Fan Card purchase.
                </p>

                <ul className="text-xs text-neutral-300 space-y-2 mb-8 font-mono">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Instant registry validation</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Direct unlock to Meet & Greet booking</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setLocation("/verify-card")}
                className="w-full py-3.5 px-6 rounded-xl border border-amber-400/80 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                I ALREADY HAVE A FAN CARD
              </button>
            </div>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
