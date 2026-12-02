import React from "react";
import { Link, useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { ArrowRight, ShieldCheck, Star, Users, Crown, CheckCircle2 } from "lucide-react";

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
            src="/hero-dark-gold.jpg"
            alt="Handshake"
            className="w-full h-full object-cover object-center filter brightness-90 contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-[#07080b]/80 to-transparent" />
          <div className="absolute inset-0 bg-radial-at-c from-transparent via-[#07080b]/60 to-[#07080b]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center space-x-2 px-3 sm:px-4 py-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 backdrop-blur-md mb-6 sm:mb-8">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-widest text-amber-300 font-mono font-medium">
              CELEBRITY MEET &amp; GREET
            </span>
          </div>

          <h1 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.1] sm:leading-[1.05] mb-5 sm:mb-6 text-balance">
            Meet the stars you love,{" "}
            <span className="italic bg-gradient-to-r from-[#fbf2c0] via-[#d4af37] to-[#aa841f] bg-clip-text text-transparent">
              in person.
            </span>
          </h1>

          <p className="text-base sm:text-xl md:text-2xl text-neutral-300 max-w-3xl font-light leading-relaxed mb-8 sm:mb-10">
            Apply for exclusive fan experiences, private meet &amp; greets and official Fan Cards — vetted, secure, and made to be unforgettable.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10">
            <Link
              href="/apply"
              className="btn-gold py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl inline-flex items-center justify-center space-x-3 text-sm sm:text-base shadow-[0_10px_35px_rgba(212,175,55,0.25)] cursor-pointer group"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl inline-flex items-center justify-center border border-amber-400/50 text-amber-300 hover:text-amber-200 hover:border-amber-300 hover:bg-amber-500/10 transition-all text-sm sm:text-base font-semibold"
            >
              How It Works
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm text-neutral-400">
            <span>Vetted applications</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Official Fan Cards</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Secure payments</span>
          </div>
        </div>
      </section>

      {/* CEO Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-luxury p-6 sm:p-10 rounded-2xl flex flex-col md:flex-row items-center gap-8 sm:gap-10">
            <img
              src="/ceo.jpg"
              alt="Dr. Matin, Chief Executive Officer"
              className="w-48 h-48 sm:w-56 sm:h-56 object-cover rounded-2xl border border-amber-500/30 shrink-0"
            />
            <div className="text-center md:text-left">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">
                From Our Chief Executive
              </span>
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-1">
                Dr. Matin
              </h2>
              <p className="text-amber-400 text-sm font-medium tracking-wide mb-4">
                Chief Executive Officer
              </p>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-4">
                Welcome to a place where fans meet the stars they admire — safely, personally, and memorably.
              </p>
              <p className="font-cinzel text-xl text-amber-300 italic">Dr. Matin</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#07080b] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">
              Meet Our Team
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              Behind every strategy, there's a team that cares, collaborates and creates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-rachel.jpg"
                alt="Rachel Collins"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">Rachel Collins</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Operating Officer</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Leads with purpose and long-term vision.</p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-thomas.jpg"
                alt="Thomas Ridley"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">Thomas Ridley</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Strategy Officer</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Turns insights into powerful strategies.</p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-emily.jpg"
                alt="Emily Dawson"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">Emily Dawson</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Technology Officer</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Builds solutions that drive the future.</p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-natalie.jpg"
                alt="Natalie Cooper"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">Natalie Cooper</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Marketing Director</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Creates meaningful connections with impact.</p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-james.jpg"
                alt="James Porter"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">James Porter</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Design Director</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Designs experiences people love.</p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl text-center">
              <img
                src="/team-laura.jpg"
                alt="Laura Bennett"
                className="w-28 h-28 object-cover rounded-full border border-amber-500/30 mx-auto mb-5"
              />
              <h3 className="font-cinzel text-xl font-bold text-white mb-1">Laura Bennett</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Human Resources Director</p>
              <p className="text-neutral-400 text-sm leading-relaxed">Cultivates a culture of growth and trust.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">
              Our Vision &amp; Mission
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">
                Vision
              </span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Our Vision</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                A world where every fan can meet the celebrity they admire — safely and personally.
              </p>
            </div>

            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">
                Mission
              </span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Our Mission</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                We verify every application, protect every meeting, and make each celebrity encounter personal and memorable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cinematic Showcase Section */}
      <section id="how-it-works" className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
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
                <h3 className="font-cinzel text-xl font-bold text-white mb-3">Bespoke Meet &amp; Greets</h3>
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
                  <span>Administrator Review &amp; Approval</span>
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
