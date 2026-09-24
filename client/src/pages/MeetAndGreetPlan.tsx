import React, { useState } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { convertUsd } from "../../../shared/catalogData";
import { trpc } from "../lib/trpc";
import { Crown, Star, ShieldCheck, ArrowRight, ArrowLeft, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function MeetAndGreetPlan() {
  const [, setLocation] = useLocation();
  const {
    email,
    fanCardId,
    selectedCelebrityId,
    selectedCelebrityName,
    selectedCelebrityCategory,
    countryCode,
    countryName,
    currencyCode,
    meetAndGreetTier,
    setMeetAndGreetTier,
    setReferenceId,
  } = useApplication();

  const [notes, setNotes] = useState("");

  const packages = [
    {
      id: "PREMIUM" as const,
      name: "PREMIUM ACCESS",
      usdPrice: 200,
      description: "Priority reserved entry, dedicated group photo opportunity, and signed commemorative itinerary.",
      features: [
        "Group Meet & Greet session with talent",
        "Professional digital photo download",
        "Official commemorative event laminate",
        "Dedicated check-in lane",
      ],
      icon: ShieldCheck,
    },
    {
      id: "STANDARD" as const,
      name: "STANDARD BACKSTAGE",
      usdPrice: 500,
      description: "Private backstage lounge access, individual photograph, soundcheck observation, and signed merchandise.",
      features: [
        "Individual 1-on-1 photo with celebrity",
        "Backstage hospitality lounge pass",
        "Exclusive acoustic soundcheck access",
        "Autographed merchandise item",
      ],
      icon: Star,
      popular: true,
    },
    {
      id: "VIP" as const,
      name: "VIP PRIVATE SALON",
      usdPrice: 700,
      description: "The utmost level of intimacy: private green room conversation, personalized greeting, and luxury concierge liaison.",
      features: [
        "Private 10-minute green room reception",
        "Uncapped photography and video greeting",
        "Personalized engraved executive keepsake",
        "All-evening escort by VIP Concierge Officer",
      ],
      icon: Crown,
    },
  ];

  const submitMeetAndGreetMutation = trpc.application.submitMeetAndGreetApplication.useMutation({
    onSuccess: (data) => {
      setReferenceId(data.application.referenceId);
      toast.success("Meet & Greet reservation logged. Proceed to payment remittance.");
      setLocation(`/payment/${data.application.referenceId}`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit Meet & Greet reservation.");
    },
  });

  const handleProceed = (tierId: "PREMIUM" | "STANDARD" | "VIP") => {
    setMeetAndGreetTier(tierId);
    submitMeetAndGreetMutation.mutate({
      email,
      fanCardId,
      celebrityId: selectedCelebrityId,
      celebrityName: selectedCelebrityName,
      celebrityCategory: selectedCelebrityCategory,
      packageTier: tierId,
      countryCode,
      countryName,
      currencyCode,
      applicantNotes: notes || undefined,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <button
          onClick={() => setLocation("/meet-and-greet/celebrities")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Change celebrity selection ({selectedCelebrityName})</span>
        </button>

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
            Meet & Greet Flow — Step 3
          </span>
          <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
            Choose Experience Package
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-xl">
            Booking with: <strong className="text-white">{selectedCelebrityName}</strong> ({selectedCelebrityCategory}) in {countryName}.
          </p>
        </div>

        {/* 3 Experience Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          {packages.map((pkg) => {
            const converted = convertUsd(pkg.usdPrice, currencyCode);
            const Icon = pkg.icon;

            return (
              <div
                key={pkg.id}
                className={`card-luxury rounded-2xl p-8 flex flex-col justify-between relative ${
                  pkg.popular ? "border-amber-400/80 shadow-[0_10px_35px_rgba(212,175,55,0.2)]" : "border-neutral-800"
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6 text-amber-400" />
                  </div>

                  <h3 className="font-cinzel text-xl font-bold text-white mb-2">{pkg.name}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed mb-6">{pkg.description}</p>

                  <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 mb-6 font-mono">
                    <span className="text-2xl font-bold text-white font-cinzel">${pkg.usdPrice} USD</span>
                    {currencyCode !== "USD" && (
                      <div className="text-xs font-semibold text-amber-400 mt-1">
                        ≈ {converted.formatted}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2.5 text-xs text-neutral-300 mb-8">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start space-x-2.5">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exact required CTA: PROCEED */}
                <button
                  type="button"
                  disabled={submitMeetAndGreetMutation.isPending}
                  onClick={() => handleProceed(pkg.id)}
                  className="btn-gold w-full py-3.5 px-6 rounded-xl text-sm font-bold tracking-wide flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
                >
                  {submitMeetAndGreetMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>PROCEED</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Notes */}
        <div className="card-luxury p-6 rounded-2xl border border-neutral-800 max-w-xl">
          <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
            Special Concierge Requests / Itinerary Accommodations
          </label>
          <textarea
            rows={2}
            placeholder="Add any specific security preferences, seating requests, or companion inquiries..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white placeholder-neutral-600 focus:outline-none"
          />
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
