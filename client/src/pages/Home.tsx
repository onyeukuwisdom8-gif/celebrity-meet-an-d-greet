import React from "react";
import { Link, useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { ArrowRight, ShieldCheck, Star, Users, Crown, CheckCircle2 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="home-landing min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      {/* Hero Section — stays dark in both themes (see .hero-dark rules in index.css) */}
      <section className="hero-dark relative overflow-hidden pt-10 pb-20 sm:pt-12 sm:pb-24 md:pt-20 md:pb-36">
        {/* Cinematic Backdrop Image with Gradients */}
        <div className="absolute inset-0 z-0 opacity-70">
          <img
            src="/hero-dark-gold.jpg"
            alt="Dark gold waves"
            className="w-full h-full object-cover object-center filter contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-[#07080b]/40 to-transparent" />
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

          <p className="text-base sm:text-xl md:text-2xl text-neutral-300 max-w-3xl font-light leading-relaxed">
            Apply for exclusive fan experiences, private meet &amp; greets and official Fan Cards — vetted, secure and unforgettable.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10">
            <Link
              href="/apply"
              className="btn-gold py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl inline-flex items-center justify-center space-x-3 text-sm sm:text-base font-bold shadow-[0_8px_30px_rgba(212,175,55,0.3)] cursor-pointer group"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl inline-flex items-center justify-center border border-neutral-700 hover:border-amber-400/60 text-neutral-200 hover:text-white text-sm sm:text-base font-semibold transition-all cursor-pointer"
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 sm:gap-10 items-start">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl flex flex-col items-center text-center">
              <div className="relative w-48 h-48 rounded-full overflow-hidden border-2 border-amber-400/40 mb-5 sm:mb-6">
                <img src="/ceo.jpg" alt="Dr. Matin, Chief Executive Officer" className="w-full h-full object-cover object-top" />
              </div>
              <h2 className="font-cinzel text-2xl font-bold text-white">Dr. Matin</h2>
              <p className="text-amber-400/90 text-xs font-mono uppercase tracking-widest mt-1">Chief Executive Officer</p>
            </div>
            <div className="pt-0 md:pt-2">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">From Our Chief Executive</span>
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-5 sm:mb-6">A Personal Welcome</h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-4">
                Welcome to Meet &amp; Greet. Every experience on this page — every private meeting, event appearance and Fan Card — is arranged and vetted by my team before it is confirmed, so the moment you meet the stars you love is exactly the moment you were promised.
              </p>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-4">
                Thank you for trusting us with it.
              </p>
              <p className="font-cinzel text-xl text-amber-300 italic">Dr. Matin</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#07080b] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">Meet The Team</span>
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Meet Our Team</h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">Behind every strategy, there's a team that cares, collaborates and creates.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-rachel.jpg" alt="Rachel Collins" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">Rachel Collins</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Executive Officer</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Leads with purpose and long-term vision.</p>
            </div>
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-thomas.jpg" alt="Thomas Ridley" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">Thomas Ridley</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Strategy Officer</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Turns insights into powerful strategies.</p>
            </div>
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-emily.jpg" alt="Emily Dawson" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">Emily Dawson</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Chief Technology Officer</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Builds solutions that drive the future.</p>
            </div>
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-natalie.jpg" alt="Natalie Cooper" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">Natalie Cooper</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Marketing Director</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Creates meaningful connections with impact.</p>
            </div>
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-james.jpg" alt="James Porter" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">James Porter</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Design Director</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Designs experiences people love.</p>
            </div>
            <div className="card-luxury p-4 sm:p-8 rounded-2xl text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 border-amber-400/40 mb-5">
                <img src="/team-laura.jpg" alt="Laura Bennett" className="w-full h-full object-cover object-top" />
              </div>
              <h3 className="font-cinzel text-base sm:text-xl font-bold text-white">Laura Bennett</h3>
              <p className="text-amber-400 text-xs font-mono uppercase tracking-widest mb-3">Human Resources Director</p>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">Cultivates a culture of growth and trust.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">Categories</span>
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Who would you like to meet?</h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">Browse by category and start your application. Every listing goes through the same vetting process before a meeting is confirmed.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Actor</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Actress</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Movie Star</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Singer</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Film Directors</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Politicians</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Sport Stars</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Comedians</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
            <div className="card-luxury p-4 sm:p-6 rounded-2xl flex items-center justify-between">
              <span className="font-cinzel text-base sm:text-xl font-bold text-white">Authors / Writers</span>
              <span className="text-amber-400 text-xl" aria-hidden="true">→</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 sm:py-20 border-t border-neutral-900 bg-[#07080b] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">How It Works</span>
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Three steps to your meeting</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="font-cinzel text-3xl font-bold text-amber-400 block mb-4">1</span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Browse &amp; choose</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">Pick a celebrity and the experience you want — a private meet &amp; greet, an event appearance, or a Fan Card.</p>
            </div>
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="font-cinzel text-3xl font-bold text-amber-400 block mb-4">2</span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Apply &amp; verify</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">Submit your application and payment details. Your request is reviewed before anything is confirmed.</p>
            </div>
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="font-cinzel text-3xl font-bold text-amber-400 block mb-4">3</span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Meet in person</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">Once approved, you'll receive your confirmation and Fan Card details with everything you need for the day.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white text-center mb-12 sm:mb-16">Our Vision &amp; Mission</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">Vision</span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Our Vision</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">A world where meeting the people you admire is no longer just a dream — where every fan can share a genuine, in-person moment with the stars who inspire them, arranged with care and complete peace of mind.</p>
            </div>
            <div className="card-luxury p-6 sm:p-8 rounded-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-400/90 block mb-2">Mission</span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-3">Our Mission</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">To connect fans with the celebrities they love through exclusive meet &amp; greets, event appearances and official Fan Cards — every experience vetted, every payment secure, and every meeting arranged to be exactly the moment that was promised.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ready to Apply CTA */}
      <section className="py-16 sm:py-20 border-t border-neutral-900 bg-[#090b10] relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Ready to apply?</h3>
          <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-7 sm:mb-8">Start your application today, or track an existing one using the reference from your confirmation.</p>
          <Link href="/apply" className="btn-gold py-3.5 sm:py-4 px-8 sm:px-10 rounded-xl inline-flex items-center justify-center space-x-3 text-sm sm:text-base font-bold shadow-[0_8px_30px_rgba(212,175,55,0.3)] cursor-pointer">
            <span>Start Application</span>
          </Link>
        </div>
      </section>

      <VisitorFooter />
    </div>
  );
}
