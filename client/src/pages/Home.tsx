import React from "react";
import { Link, useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { ArrowRight, Sparkles, ShieldCheck, Star, Users, Crown, CheckCircle2 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-20 sm:pt-12 sm:pb-24 md:pt-20 md:pb-36">
        {/* Cinematic Backdrop Image with Gradients */}
        <div className="absolute inset-0 z-0 opacity-25">
          <img
            src="/manus-storage/e8mdsNCp4B38_96cc6b6c.jpg"
            alt="Cinematic Stage and Audience"
            className="w-full h-full object-cover object-center filter brightness-90 contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-[#07080b]/80 to-transparent" />
          <div className="absolute inset-0 bg-radial-at-c from-transparent via-[#07080b]/60 to-[#07080b]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 backdrop-blur-md mb-6 sm:mb-8">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-widest text-amber-300 font-mono font-medium">
              Official Meet & Greet Verification Platform
            </span>
          </div>

          <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white leading-[1.08] sm:leading-none mb-5 sm:mb-6 text-balance">
            CELEBRITY <span className="bg-gradient-to-r from-[#fbf2c0] via-[#d4af37] to-[#aa841f] bg-clip-text text-transparent">MEET</span>
          </h1>

          <p className="text-base sm:text-xl md:text-2xl text-neutral-300 max-w-3xl font-light leading-relaxed mb-4">
            Exclusive fan experiences, personal and professionally organized encounters, and verified access between fans and world-renowned talent.
          </p>

          <p className="text-sm text-neutral-400 max-w-2xl mb-8 sm:mb-10 leading-relaxed">
            Every booking is protected through rigorous Fan Card governance, ensuring security, legitimacy, and an unforgettable standard of entertainment hospitality.
          </p>

          {/* Primary CTA: APPLY NOW → */}
          <div className="w-full max-w-xs flex flex-col items-center space-y-3">
            <button
              onClick={() => setLocation("/apply")}
              className="btn-gold w-full py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl flex items-center justify-center space-x-3 text-sm sm:text-base shadow-[0_10px_35px_rgba(212,175,55,0.25)] cursor-pointer group"
            >
              <span>APPLY NOW</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>
            <span className="text-xs text-neutral-500 tracking-wide">
              Step 1: Dedicated Application Entry
            </span>
          </div>
        </div>
      </section>

      {/* Cinematic Showcase Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">
              The Standard of Access
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">
              Designed for Authentic Connection
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              We bridge the gap between global culture creators and their most dedicated supporters through structured, verified hospitality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-3">Official Fan Card Eligibility</h3>
                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                  Verified security vetting. Fan Cards establish authentic identity, prevent speculative scalping, and guarantee VIP compliance before any booking proceeds.
                </p>
              </div>
              <ul className="text-xs space-y-2 text-neutral-300 font-mono">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Unique Admin-Issued Identifier</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Global Currency Valuation</span>
                </li>
              </ul>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
                  <Star className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-3">Bespoke Meet & Greets</h3>
                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                  Intimate backstage access, private acoustic rehearsals, red carpet appearances, and private lounge conversations curated directly with talent management.
                </p>
              </div>
              <ul className="text-xs space-y-2 text-neutral-300 font-mono">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>40+ Curated Entertainment Categories</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Tailored Experience Tiers</span>
                </li>
              </ul>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
                  <Crown className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-3">Concierge Communication</h3>
                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                  Direct liaison with the CELEBRITY MEET concierge team. Receive live application status updates, coordinate scheduling, and verify wire confirmations securely.
                </p>
              </div>
              <ul className="text-xs space-y-2 text-neutral-300 font-mono">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Direct Encrypted Inquiries</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Administrator Review & Approval</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Cinematic Banner / Atmosphere */}
      <section className="relative py-20 sm:py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/manus-storage/bBCLKBqfUlZS_9cfbe665.jpg"
            alt="Crowd silhouettes backlit by stage lights"
            className="w-full h-full object-cover filter brightness-50"
          />
          <div className="absolute inset-0 bg-[#07080b]/80" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-3">
            Begin Your Application
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-extrabold text-white mb-5 sm:mb-6 text-balance">
            Your Moment With The Stars
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base max-w-2xl mx-auto mb-7 sm:mb-8 leading-relaxed">
            Step through our dedicated protocol. From fan identity registration to verified backstage admission, experience entertainment access as it was meant to be.
          </p>
          <button
            onClick={() => setLocation("/apply")}
            className="btn-gold py-3.5 sm:py-4 px-8 sm:px-10 rounded-xl inline-flex items-center space-x-3 text-sm sm:text-base font-bold shadow-[0_8px_30px_rgba(212,175,55,0.3)] cursor-pointer"
          >
            <span>APPLY NOW →</span>
          </button>
        </div>
      </section>

      <VisitorFooter />
    </div>
  );
}
