import React from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { CountrySelector } from "../components/CountrySelector";
import { convertUsd } from "../../../shared/catalogData";
import { Crown, Star, ShieldCheck, Award, Gem, ArrowLeft, ArrowRight, Check } from "lucide-react";

export default function FanCardPlans() {
  const [, setLocation] = useLocation();
  const { countryCode, countryName, currencyCode, setCountry, setFanCard } = useApplication();

  const tiers = [
    {
      id: "PREMIUM" as const,
      name: "PREMIUM",
      usdPrice: 200,
      description: "Essential verified membership granting eligibility to standard celebrity events and priority ticket allocations.",
      features: [
        "Official Admin-Issued Fan Card ID",
        "Celebrity Meet & Greet booking eligibility",
        "Digital Member Credential Card",
        "Direct concierge messaging desk",
        "Single-event access priority",
      ],
      icon: ShieldCheck,
      recommended: false,
    },
    {
      id: "STANDARD" as const,
      name: "STANDARD",
      usdPrice: 500,
      description: "Enhanced tier offering privileged stage proximity, acoustic soundcheck access, and accelerated review queues.",
      features: [
        "All Premium tier benefits included",
        "Priority administrator approval queue",
        "Soundcheck & rehearsal access eligibility",
        "Commemorative physical credential option",
        "Multi-event booking privileges",
      ],
      icon: Star,
      recommended: true,
    },
    {
      id: "VIP" as const,
      name: "VIP",
      usdPrice: 700,
      description: "The pinnacle of entertainment access: intimate backstage salons, private photograph credentials, and personal management liaison.",
      features: [
        "All Standard tier benefits included",
        "Highest tier booking eligibility (Private Lounge)",
        "Dedicated VIP Concierge Officer",
        "Guaranteed 24-Hour Administrator Review",
        "Exclusive merchandise gift ensemble",
      ],
      icon: Crown,
      recommended: false,
    },
    {
      id: "ELITE" as const,
      name: "ELITE",
      usdPrice: 1023,
      description: "Beyond VIP: private celebrity salon access, front-row reserved seating, and a personal liaison from arrival to farewell.",
      features: [
        "All VIP tier benefits included",
        "Private celebrity salon access",
        "Front-row reserved seating",
        "Personal event liaison",
        "Priority 12-Hour Administrator Review",
      ],
      icon: Award,
      recommended: false,
    },
    {
      id: "ROYAL" as const,
      name: "ROYAL",
      usdPrice: 1200,
      description: "The highest honour: red-carpet arrival, a private meet-and-greet suite, and a dedicated management liaison for the whole experience.",
      features: [
        "All Elite tier benefits included",
        "Red-carpet arrival & private meet-and-greet suite",
        "Dedicated management liaison",
        "Guaranteed same-day Administrator Review",
        "Exclusive royal gift ensemble",
      ],
      icon: Gem,
      recommended: false,
    },
  ];

  const handleSelectTier = (tierId: "PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL") => {
    setFanCard("", tierId, "pending");
    setLocation("/fan-card/details");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <button
          onClick={() => setLocation("/apply/decision")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to decision screen</span>
        </button>

        {/* Header & Country / Currency Selector */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-2">
              Step 2: Choose Membership Tier
            </span>
            <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
              Official Fan Card Tiers
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2 max-w-xl leading-relaxed">
              Base prices are denominated in USD. Equivalent amounts in your country's currency are calculated below using configured benchmark exchange rates.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
              Select Your Country & Currency:
            </label>
            <CountrySelector
              selectedCountryCode={countryCode}
              onSelectCountry={(code, name, currency) => setCountry(code, name, currency)}
            />
          </div>
        </div>

        {/* 5 Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {tiers.map((tier) => {
            const converted = convertUsd(tier.usdPrice, currencyCode);
            const Icon = tier.icon;

            return (
              <div
                key={tier.id}
                className={`card-luxury rounded-2xl p-8 flex flex-col justify-between relative ${
                  tier.recommended
                    ? "border-amber-400/80 shadow-[0_10px_35px_rgba(212,175,55,0.2)] scale-[1.02]"
                    : "border-neutral-800"
                }`}
              >
                {tier.recommended && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-amber-300 text-[#0b0c10] text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full shadow-md">
                    Most Popular Choice
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-amber-400" />
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-400/90 tracking-widest">
                      {tier.name}
                    </span>
                  </div>

                  <h3 className="font-cinzel text-2xl font-bold text-white mb-2">{tier.name} TIER</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed mb-6">{tier.description}</p>

                  {/* Pricing Display */}
                  <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 mb-6">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-extrabold text-white font-cinzel">
                        ${tier.usdPrice}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">USD Base</span>
                    </div>
                    {currencyCode !== "USD" && (
                      <div className="mt-1 text-sm font-semibold text-amber-400 font-mono">
                        ≈ {converted.formatted}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2.5 text-xs text-neutral-300 mb-8">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start space-x-2.5">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exact required CTA: GET STARTED */}
                <button
                  onClick={() => handleSelectTier(tier.id)}
                  className={`w-full py-4 px-6 rounded-xl text-sm font-bold tracking-wide flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                    tier.recommended
                      ? "btn-gold"
                      : "bg-[#161822] hover:bg-neutral-800 text-white border border-neutral-700 hover:border-amber-400"
                  }`}
                >
                  <span>GET STARTED</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="card-luxury p-6 rounded-xl border border-neutral-800 text-xs text-neutral-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            <strong className="text-white">Notice of Separate Process:</strong> Fan Card acquisition and Meet & Greet payment are distinct workflows. Acquiring or submitting payment for a Fan Card does not automatically unlock or charge for Meet & Greet bookings until an administrator reviews, approves, and issues your official Fan Card ID.
          </p>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
