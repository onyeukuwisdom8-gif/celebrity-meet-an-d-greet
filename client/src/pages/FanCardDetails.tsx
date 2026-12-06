import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { CountrySelector } from "../components/CountrySelector";
import { convertUsd } from "../../../shared/catalogData";
import { ArrowLeft, ArrowRight, UserCheck, Shield } from "lucide-react";
import { toast } from "sonner";

export default function FanCardDetails() {
  const [, setLocation] = useLocation();
  const {
    email,
    fullName,
    phone,
    countryCode,
    countryName,
    currencyCode,
    fanCardTier,
    setApplicantDetails,
    setCountry,
  } = useApplication();

  const [inputName, setInputName] = useState(fullName || "");
  const [inputPhone, setInputPhone] = useState(phone || "");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!email) {
      setLocation("/apply/email");
    }
  }, [email, setLocation]);

  const tierPrices: Record<string, number> = {
    PREMIUM: 200,
    STANDARD: 500,
    VIP: 700,
    ELITE: 1023,
    ROYAL: 1200,
  };
  const baseUsd = tierPrices[fanCardTier] || 200;
  const converted = convertUsd(baseUsd, currencyCode);

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim()) {
      toast.error("Please provide your full legal name as it should appear on your Fan Card.");
      return;
    }

    setApplicantDetails({
      fullName: inputName.trim(),
      phone: inputPhone.trim(),
    });

    setLocation("/fan-card/review");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <button
          onClick={() => setLocation("/fan-card/plans")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to tier selection</span>
        </button>

        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-2">
            Step 3: Applicant Details & Residency
          </span>
          <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
            Fan Card Applicant Dossier
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            Please provide your official holder credentials for administrative vetting and membership issuance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleProceed} className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Full Legal Name (Holder Name) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Johnathan Vance"
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-sm text-white placeholder-neutral-600 focus:outline-none"
                />
                <span className="text-[11px] text-neutral-500 mt-1 block">
                  Must match your government-issued identification for event security check-in.
                </span>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Verified Contact Email
                </label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full bg-[#0d0e14] border border-neutral-800 rounded-xl py-3 px-4 text-sm text-neutral-400 font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Phone Number (Optional / International)
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={inputPhone}
                  onChange={(e) => setInputPhone(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-sm text-white placeholder-neutral-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Country / Territory of Residence *
                </label>
                <CountrySelector
                  selectedCountryCode={countryCode}
                  onSelectCountry={(code, name, curr) => setCountry(code, name, curr)}
                />
                <span className="text-[11px] text-neutral-500 mt-1 block">
                  Determines your billing currency ({currencyCode}) and regional event routing.
                </span>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Application Notes / Concierge Requests
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide any specific preferences, accessibility needs, or inquiries for the administrator..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-sm text-white placeholder-neutral-600 focus:outline-none"
                />
              </div>

              {/* Exact required CTA: PROCEED */}
              <button
                type="submit"
                className="btn-gold w-full py-4 px-6 rounded-xl flex items-center justify-center space-x-2 text-base font-bold tracking-wide cursor-pointer"
              >
                <span>PROCEED</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-6">
            <div className="card-luxury p-6 rounded-2xl border border-amber-500/30">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 block mb-1">
                Selected Plan
              </span>
              <h3 className="font-cinzel text-xl font-bold text-white mb-4">
                {fanCardTier} Fan Card
              </h3>

              <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 space-y-2 mb-4 font-mono text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Base Price:</span>
                  <span className="text-white font-bold">${baseUsd}.00 USD</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Selected Country:</span>
                  <span className="text-amber-300 font-medium">{countryName}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Local Currency:</span>
                  <span className="text-amber-300 font-bold">{currencyCode}</span>
                </div>
                {currencyCode !== "USD" && (
                  <div className="pt-2 border-t border-neutral-800 flex justify-between text-amber-400 font-bold text-sm">
                    <span>Local Total:</span>
                    <span>{converted.formatted}</span>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-neutral-400 leading-normal space-y-2">
                <p className="flex items-start space-x-1.5">
                  <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Only administrators generate official Fan Card IDs upon payment verification.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
