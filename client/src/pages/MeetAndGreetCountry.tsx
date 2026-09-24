import React from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { CountrySelector } from "../components/CountrySelector";
import { Globe, ArrowRight, ArrowLeft, ShieldCheck } from "lucide-react";

export default function MeetAndGreetCountry() {
  const [, setLocation] = useLocation();
  const { fanCardId, fanCardStatus, countryCode, countryName, currencyCode, setCountry } = useApplication();

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto w-full flex flex-col justify-center">
        <button
          onClick={() => setLocation("/verify-card")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fan Card verification</span>
        </button>

        <div className="card-luxury p-8 sm:p-10 rounded-2xl border border-amber-500/30 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
            <Globe className="w-6 h-6 text-amber-400" />
          </div>

          <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 block mb-1">
            Meet & Greet Flow — Step 1
          </span>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white mb-2">
            Select Event Country & Currency
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mb-6 leading-relaxed">
            Choose the country or territory where you intend to experience your Meet and Greet engagement. This will filter local and global celebrity itineraries and set your pricing currency.
          </p>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                Country / Territory of Event *
              </label>
              <CountrySelector
                selectedCountryCode={countryCode}
                onSelectCountry={(code, name, curr) => setCountry(code, name, curr)}
              />
              <span className="text-[11px] text-neutral-500 mt-1.5 block">
                Over 150 countries available. Current currency mapping: <strong className="text-amber-300 font-mono">{currencyCode}</strong>
              </span>
            </div>

            {fanCardId && (
              <div className="p-3.5 rounded-xl bg-[#10121a] border border-neutral-800 flex items-center justify-between font-mono text-xs">
                <span className="text-neutral-400">Authenticated Fan Card:</span>
                <span className="text-amber-400 font-bold">{fanCardId}</span>
              </div>
            )}

            {/* Exact required CTA: PROCEED */}
            <button
              onClick={() => setLocation("/meet-and-greet/celebrities")}
              className="btn-gold w-full py-4 px-6 rounded-xl flex items-center justify-center space-x-2 text-base font-bold tracking-wide cursor-pointer"
            >
              <span>PROCEED</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
