import React from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Loader2, LockKeyhole, ShieldAlert } from "lucide-react";

interface AdminAccessGateProps {
  children: React.ReactNode;
}

/**
 * Client-facing access gate. Server-side adminProcedure remains the source of truth.
 * Project owner is assigned the admin role during Manus OAuth sign-in.
 */
export default function AdminAccessGate({ children }: AdminAccessGateProps) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#08090d] text-white flex items-center justify-center p-5">
        <div className="max-w-md w-full card-luxury rounded-2xl border border-amber-500/30 p-9 text-center">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <LockKeyhole className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="font-cinzel text-2xl font-bold text-white mb-2">Administrative Access Required</h1>
          <p className="text-sm text-neutral-400 leading-relaxed mb-7">
            Sign in with the authorized CELEBRITY MEET owner account to access applicant dossiers, payment controls, Fan Card issuance, and configuration settings.
          </p>
          <button
            onClick={() => startLogin()}
            className="btn-gold w-full py-3.5 px-6 rounded-xl text-sm font-bold cursor-pointer"
          >
            SIGN IN TO ADMIN PORTAL
          </button>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#08090d] text-white flex items-center justify-center p-5">
        <div className="max-w-md w-full card-luxury rounded-2xl border border-red-500/30 p-9 text-center">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7 text-red-400" />
          </div>
          <h1 className="font-cinzel text-2xl font-bold text-white mb-2">Access Restricted</h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Your authenticated account does not have the required administrator role. Applicant, payment, and Fan Card records remain protected.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
