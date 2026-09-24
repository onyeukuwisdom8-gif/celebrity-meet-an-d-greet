import React, { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import FanCardVisual from "../components/FanCardVisual";
import { useApplication } from "../contexts/ApplicationContext";
import { trpc } from "../lib/trpc";
import { ShieldCheck, ArrowRight, ArrowLeft, Loader2, AlertCircle, CheckCircle2, UserCheck } from "lucide-react";
import { toast } from "sonner";

export default function VerifyCard() {
  const [, setLocation] = useLocation();
  const { email, fanCardId, setFanCard, setEmail } = useApplication();

  const [inputEmail, setInputEmail] = useState(email || "");
  const [inputCardId, setInputCardId] = useState(fanCardId || "");
  const [validationResult, setValidationResult] = useState<any>(null);
  const [qrToken] = useState(() => new URLSearchParams(window.location.search).get("token") || "");

  const verifyMutation = trpc.fanCard.verify.useMutation({
    onSuccess: (data) => {
      setValidationResult(data);
      if (data.valid && data.card) {
        setFanCard(data.card.fanCardId, data.card.tier, data.card.status);
        setEmail(inputEmail.trim().toLowerCase());
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to verify Fan Card.");
    },
  });

  const verifyQrMutation = trpc.fanCard.verifyByToken.useMutation({
    onSuccess: (data) => {
      setValidationResult(data);
      if (data.valid && "card" in data && data.card) {
        setFanCard(data.card.fanCardId, data.card.tier, data.card.status);
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to verify the Fan Card QR code.");
    },
  });

  useEffect(() => {
    if (qrToken) {
      verifyQrMutation.mutate({ token: qrToken });
    }
  }, [qrToken]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCardId.trim() || !inputEmail.trim()) {
      toast.error("Please enter both your Fan Card ID and matching email.");
      return;
    }
    verifyMutation.mutate({
      fanCardId: inputCardId.trim(),
      email: inputEmail.trim(),
    });
  };

  const handleProceedToMeetAndGreet = () => {
    if (validationResult?.valid) {
      setLocation("/meet-and-greet/country");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative">
        <div className="relative z-10 max-w-xl w-full">
          <button
            onClick={() => setLocation("/apply/decision")}
            className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to decision screen</span>
          </button>

          <div className="card-luxury p-8 sm:p-10 rounded-2xl border border-amber-500/30 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
              <UserCheck className="w-6 h-6 text-amber-400" />
            </div>

            <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white mb-2">
              Official Fan Card Registry
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mb-6 leading-relaxed">
              Enter your official administrator-issued Fan Card ID and the exact email address linked to your credential record.
            </p>

            {qrToken ? (
              <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-100">
                <strong className="text-amber-300 block mb-1">Fan Card QR Scan Received</strong>
                The secure QR token is identifying your Fan Card automatically. No manual Fan Card ID entry is required.
                {verifyQrMutation.isPending && <Loader2 className="inline-block w-3.5 h-3.5 animate-spin ml-2" />}
              </div>
            ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Official Fan Card ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CM-FC-9842-VIP"
                  value={inputCardId}
                  onChange={(e) => setInputCardId(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-sm text-white font-mono placeholder-neutral-600 focus:outline-none uppercase"
                />
                <span className="text-[11px] text-neutral-500 mt-1 block">
                  Only administrators issue official Fan Card IDs. Visitors cannot generate their own IDs.
                </span>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Matching Registered Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-sm text-white placeholder-neutral-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifyMutation.isPending}
                className="btn-gold w-full py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold tracking-wide cursor-pointer disabled:opacity-60"
              >
                {verifyMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Querying Central Registry...</span>
                  </>
                ) : (
                  <span>Validate Fan Card Credentials</span>
                )}
              </button>
            </form>
            )}

            {/* Validation Outcome Notification Card */}
            {validationResult && (
              <div
                className={`mt-6 p-5 rounded-xl border text-xs leading-relaxed ${
                  validationResult.valid
                    ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
                    : "bg-red-950/40 border-red-500/40 text-red-200"
                }`}
              >
                <div className="flex items-start space-x-3">
                  {validationResult.valid ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="font-bold text-sm mb-1">
                      {validationResult.valid ? "Eligibility Verified" : "Access Restricted"}
                    </p>
                    <p className="mb-3">{validationResult.message}</p>

                    {validationResult.card && (
                      <div className="bg-[#0c0e14] p-3 rounded-lg border border-neutral-800 space-y-1 font-mono text-[11px] text-neutral-300">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Fan Card ID:</span>
                          <span className="font-semibold">{validationResult.card.fanCardId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Holder:</span>
                          <span className="font-semibold">{validationResult.card.holderName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Tier:</span>
                          <span className="text-amber-400 font-bold">{validationResult.card.tier}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Card Status:</span>
                          <span className={`uppercase font-bold ${
                            validationResult.card.status === "active" ? "text-emerald-400" : "text-amber-400"
                          }`}>{validationResult.card.status}</span>
                        </div>
                      </div>
                    )}

                    {/* If valid -> DO NOT make visitor buy another card. Send directly to Meet & Greet */}
                    {validationResult.valid && (
                      <div className="mt-4 pt-3 border-t border-emerald-500/20">
                        <p className="text-xs text-neutral-300 mb-3">
                          You do not need to purchase another Fan Card. Your membership unlocks direct Meet & Greet selection.
                        </p>
                        <button
                          onClick={handleProceedToMeetAndGreet}
                          className="btn-gold w-full py-3 px-4 rounded-lg flex items-center justify-center space-x-2 text-xs font-bold cursor-pointer"
                        >
                          <span>Proceed to Meet & Greet Selection</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Render the exact stored card record used by the Admin Panel. */}
            {validationResult?.valid && validationResult.card && (
              <div className="mt-8">
                <FanCardVisual card={validationResult.card} />
              </div>
            )}
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
