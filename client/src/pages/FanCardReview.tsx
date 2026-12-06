import React from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { convertUsd } from "../../../shared/catalogData";
import { trpc } from "../lib/trpc";
import { ArrowLeft, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function FanCardReview() {
  const [, setLocation] = useLocation();
  const {
    email,
    fullName,
    phone,
    countryCode,
    countryName,
    currencyCode,
    fanCardTier,
    setReferenceId,
  } = useApplication();

  const tierPrices: Record<string, number> = {
    PREMIUM: 200,
    STANDARD: 500,
    VIP: 700,
    ELITE: 1023,
    ROYAL: 1200,
  };
  const baseUsd = tierPrices[fanCardTier] || 200;
  const converted = convertUsd(baseUsd, currencyCode);

  const submitMutation = trpc.application.submitFanCardApplication.useMutation({
    onSuccess: (data) => {
      setReferenceId(data.application.referenceId);
      toast.success("Application created. Proceeding to official payment.");
      setLocation(`/payment/${data.application.referenceId}`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit application.");
    },
  });

  const handleConfirmAndProceed = () => {
    submitMutation.mutate({
      email,
      fullName: fullName || "Valued Applicant",
      phone: phone || undefined,
      countryCode,
      countryName,
      currencyCode,
      tier: fanCardTier,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full">
        <button
          onClick={() => setLocation("/fan-card/details")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Edit applicant details</span>
        </button>

        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-2">
            Step 4: Application Review
          </span>
          <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
            Verify Your Information
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            Please carefully review your dossier before submitting your Fan Card application for payment.
          </p>
        </div>

        <div className="card-luxury p-8 rounded-2xl border border-amber-500/30 space-y-8">
          {/* Membership Tier Card */}
          <div className="p-5 rounded-xl bg-[#11131c] border border-neutral-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
                Requested Credential
              </span>
              <h2 className="font-cinzel text-2xl font-bold text-white">
                {fanCardTier} Fan Card
              </h2>
              <span className="text-xs text-neutral-400">
                Official Celebrity Meet Membership
              </span>
            </div>
            <div className="text-left sm:text-right font-mono">
              <span className="text-2xl font-bold text-white font-cinzel">${baseUsd} USD</span>
              {currencyCode !== "USD" && (
                <div className="text-xs font-semibold text-amber-400">
                  ≈ {converted.formatted}
                </div>
              )}
            </div>
          </div>

          {/* Applicant Details Table */}
          <div className="space-y-3 text-sm">
            <h3 className="font-cinzel text-base font-bold text-neutral-200 border-b border-neutral-800 pb-2">
              Applicant Records
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 rounded-lg bg-[#10121a] border border-neutral-800/80">
                <span className="text-neutral-500 block mb-1">Full Legal Name:</span>
                <span className="text-white font-semibold text-sm">{fullName}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#10121a] border border-neutral-800/80">
                <span className="text-neutral-500 block mb-1">Official Email:</span>
                <span className="text-white font-semibold text-sm">{email}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#10121a] border border-neutral-800/80">
                <span className="text-neutral-500 block mb-1">Country / Territory:</span>
                <span className="text-amber-300 font-semibold">{countryName} ({countryCode})</span>
              </div>
              <div className="p-3 rounded-lg bg-[#10121a] border border-neutral-800/80">
                <span className="text-neutral-500 block mb-1">Telephone Contact:</span>
                <span className="text-white font-semibold">{phone || "Not specified"}</span>
              </div>
            </div>
          </div>

          {/* Policy Reminder */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed flex items-start space-x-3">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-300 mb-0.5">Separate Approval Protocol:</strong>
              Submitting or paying for this Fan Card places your application in <em>Pending</em> status. An administrator must manually verify your remittance and issue your unique Official Fan Card ID before Meet & Greet booking access is unlocked.
            </div>
          </div>

          {/* Exact required CTA: PROCEED */}
          <button
            onClick={handleConfirmAndProceed}
            disabled={submitMutation.isPending}
            className="btn-gold w-full py-4 px-6 rounded-xl flex items-center justify-center space-x-2 text-base font-bold tracking-wide cursor-pointer disabled:opacity-60"
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating Dossier & Reference ID...</span>
              </>
            ) : (
              <>
                <span>PROCEED TO PAYMENT</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
