import React, { useState } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { trpc } from "../lib/trpc";
import { Mail, ArrowRight, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function EmailEntry() {
  const [, setLocation] = useLocation();
  const { email, setEmail } = useApplication();
  const [inputEmail, setInputEmail] = useState(email || "");

  const identifyMutation = trpc.application.identifyEmail.useMutation({
    onSuccess: (data) => {
      setEmail(inputEmail.trim().toLowerCase());
      toast.success("Email verified. Proceeding to Fan Card selection.");
      setLocation("/apply/decision");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to process email. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputEmail.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      toast.error("Please enter a valid official email address.");
      return;
    }
    identifyMutation.mutate({ email: trimmed });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 flex items-center justify-center py-8 sm:py-16 px-4 sm:px-6 lg:px-8 relative">
        <div className="relative z-10 max-w-lg w-full">
          <button
            onClick={() => setLocation("/apply")}
            className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-4 sm:mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to application entry</span>
          </button>

          <div className="card-luxury p-5 sm:p-10 rounded-2xl border border-amber-500/30 shadow-2xl">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-5 sm:mb-6">
              <Mail className="w-6 h-6 text-amber-400" />
            </div>

            <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white mb-3 sm:mb-2">
              Applicant Identification
            </h1>

            <div className="p-3.5 sm:p-4 rounded-xl bg-[#12141c] border border-neutral-800 mb-5 sm:mb-6 text-xs text-neutral-300 leading-relaxed">
              <p className="font-semibold text-amber-400/90 mb-1 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Identification Notice</span>
              </p>
              Please enter your official email address. Your email is used to uniquely identify your application, track your vetting status, and connect existing membership credentials.
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Official Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={inputEmail}
                    onChange={(e) => setInputEmail(e.target.value)}
                    className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3.5 pl-11 pr-4 text-base sm:text-sm text-white placeholder-neutral-600 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={identifyMutation.isPending}
                className="btn-gold w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl flex items-center justify-center space-x-2 sm:space-x-3 text-sm sm:text-base font-bold tracking-wide cursor-pointer disabled:opacity-60"
              >
                {identifyMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Verifying Profile...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Fan Card Decision</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            <p className="text-[11px] text-neutral-500 text-center mt-6">
              Fan Card IDs are not requested on this initial screen. You will choose your membership path on the next step.
            </p>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
