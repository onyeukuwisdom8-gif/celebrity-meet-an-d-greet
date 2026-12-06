import React, { useEffect, useState } from "react";
import { trpc } from "../lib/trpc";
import { Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { ADMIN_TOKEN_STORAGE_KEY } from "@shared/const";

/**
 * Password gate for the unlinked Admin Panel.
 *
 * - No password set yet: shows a "Create your admin password" form. The
 *   Admin Panel URL itself is the create-password URL — the owner opens it
 *   and sets the password there.
 * - Password set: shows an "Enter admin password" form.
 * - A valid session token in sessionStorage skips the form (7-day token).
 *
 * This replaces the unused Manus-OAuth AdminAccessGate, whose OAuth values
 * are unset in production.
 */
export default function AdminPasswordGate({ children }: { children: React.ReactNode }) {
  const [storedToken, setStoredToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const statusQuery = trpc.adminAuth.getStatus.useQuery(undefined, { retry: false });
  const verifyQuery = trpc.adminAuth.verify.useQuery(
    { token: storedToken ?? "" },
    { enabled: !!storedToken && !authed, retry: false },
  );

  // Verify a stored token on load; a bad or expired token drops back to the form.
  useEffect(() => {
    if (!storedToken || authed) return;
    if (verifyQuery.isSuccess) {
      if (verifyQuery.data.valid) {
        setAuthed(true);
      } else {
        clearStoredToken();
      }
    } else if (verifyQuery.isError) {
      clearStoredToken();
    }
  }, [verifyQuery.isSuccess, verifyQuery.isError, verifyQuery.data, storedToken, authed]);

  function clearStoredToken() {
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      // sessionStorage unavailable
    }
    setStoredToken(null);
  }

  function saveToken(token: string) {
    try {
      sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    } catch {
      // sessionStorage unavailable — the session just won't survive a reload
    }
    setStoredToken(token);
    setAuthed(true);
  }

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: (res) => {
      setBusy(false);
      setError("");
      saveToken(res.token);
    },
    onError: (err) => {
      setBusy(false);
      setError(err.message || "Sign-in failed. Please try again.");
    },
  });

  const setPasswordMutation = trpc.adminAuth.setPassword.useMutation({
    onSuccess: () => {
      // Password created — sign in with it right away.
      loginMutation.mutate({ password });
    },
    onError: (err) => {
      setBusy(false);
      setError(err.message || "Could not create the password. Please try again.");
    },
  });

  if (statusQuery.isLoading || (storedToken && !authed && verifyQuery.isLoading)) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    );
  }

  if (statusQuery.isError) {
    return (
      <div className="min-h-screen bg-[#08090d] text-white flex items-center justify-center p-5">
        <div className="max-w-md w-full card-luxury rounded-2xl border border-red-500/30 p-9 text-center">
          <h1 className="font-cinzel text-2xl font-bold text-white mb-2">Admin Panel Unavailable</h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            The admin service could not be reached. Please check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  if (authed) return <>{children}</>;

  const passwordSet = statusQuery.data?.passwordSet ?? false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!passwordSet) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setBusy(true);
      setPasswordMutation.mutate({ password, confirmPassword });
    } else {
      if (!password) {
        setError("Please enter your admin password.");
        return;
      }
      setBusy(true);
      loginMutation.mutate({ password });
    }
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-white flex items-center justify-center p-5">
      <div className="max-w-md w-full card-luxury rounded-2xl border border-amber-500/30 p-9 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
          {passwordSet ? (
            <LockKeyhole className="w-7 h-7 text-amber-400" />
          ) : (
            <ShieldCheck className="w-7 h-7 text-amber-400" />
          )}
        </div>
        <h1 className="font-cinzel text-2xl font-bold text-white mb-2">
          {passwordSet ? "Admin Sign-In" : "Create Your Admin Password"}
        </h1>
        <p className="text-sm text-neutral-400 leading-relaxed mb-7">
          {passwordSet
            ? "Enter your admin password to access applicant dossiers, payment controls, Fan Card issuance, and configuration settings."
            : "No admin password has been set yet. Create one now — only you will be able to open this panel afterwards. Keep it safe; it is the only key to the admin panel."}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
              {passwordSet ? "Admin password" : "New admin password"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={passwordSet ? "current-password" : "new-password"}
              placeholder="At least 8 characters"
              className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>
          {!passwordSet && (
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                Repeat password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Repeat the password"
                className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          )}
          {error && (
            <p className="text-sm text-red-400 text-center">{error}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="btn-gold w-full py-3.5 px-6 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50"
          >
            {busy ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Please wait…
              </span>
            ) : passwordSet ? (
              "SIGN IN TO ADMIN PANEL"
            ) : (
              "CREATE PASSWORD & ENTER"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
