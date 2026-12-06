import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "../lib/trpc";
import { ADMIN_TOKEN_STORAGE_KEY } from "@shared/const";
import {
  ShieldCheck,
  Building2,
  Coins,
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
  LockKeyhole
} from "lucide-react";
import { toast } from "sonner";

export default function AdminSettings() {
  const settingsQuery = trpc.admin.getSettings.useQuery();

  const [bankHolder, setBankHolder] = useState("");
  const [bankName, setBankName] = useState("");
  const [accNumber, setAccNumber] = useState("");
  const [routingSwift, setRoutingSwift] = useState("");
  const [instructions, setInstructions] = useState("");

  const [btcWallet, setBtcWallet] = useState("");
  const [ethWallet, setEthWallet] = useState("");
  const [solWallet, setSolWallet] = useState("");
  const [polWallet, setPolWallet] = useState("");

  // Admin password change (the password gate that protects this panel).
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const changePasswordMutation = trpc.adminAuth.changePassword.useMutation({
    onSuccess: () => {
      toast.success("Admin password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to change the admin password.");
    },
  });

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    let token = "";
    try {
      token = sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || "";
    } catch {
      token = "";
    }
    changePasswordMutation.mutate({
      token,
      currentPassword,
      newPassword,
      confirmPassword: confirmNewPassword,
    });
  };

  useEffect(() => {
    if (settingsQuery.data) {
      const b = settingsQuery.data.bankDetails;
      if (b) {
        setBankHolder(b.accountHolder || "");
        setBankName(b.bank || "");
        setAccNumber(b.accountNumber || "");
        setRoutingSwift(b.routingSwift || "");
        setInstructions(b.instructions || "");
      }

      const w = settingsQuery.data.cryptoWallets;
      if (Array.isArray(w)) {
        w.forEach((item: any) => {
          if (item.asset === "BTC") setBtcWallet(item.walletAddress || "");
          if (item.asset === "ETH") setEthWallet(item.walletAddress || "");
          if (item.asset === "SOL") setSolWallet(item.walletAddress || "");
          if (item.asset === "POL") setPolWallet(item.walletAddress || "");
        });
      }
    }
  }, [settingsQuery.data]);

  const updateMutation = trpc.admin.updateSettings.useMutation({
    onSuccess: () => {
      toast.success("Administrator payment settings saved successfully.");
      settingsQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update settings.");
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const cryptoWallets = [
      {
        asset: "BTC",
        name: "Bitcoin",
        network: "Bitcoin Mainnet",
        walletAddress: btcWallet.trim(),
      },
      {
        asset: "ETH",
        name: "Ethereum",
        network: "ERC-20 (Ethereum Mainnet)",
        walletAddress: ethWallet.trim(),
      },
      {
        asset: "SOL",
        name: "Solana",
        network: "Solana Mainnet-Beta",
        walletAddress: solWallet.trim(),
      },
      {
        asset: "POL",
        name: "Polygon (POL)",
        network: "Polygon POS",
        walletAddress: polWallet.trim(),
      },
    ];

    updateMutation.mutate({
      bankDetails: {
        accountHolder: bankHolder.trim(),
        bank: bankName.trim(),
        accountNumber: accNumber.trim(),
        routingSwift: routingSwift.trim(),
        instructions: instructions.trim(),
      },
      cryptoWallets,
    });
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f1f3f7] flex flex-col font-sans">
      <header className="border-b border-neutral-800 bg-[#0d0f17] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/cme-operations-console-7f4d9a2c" className="inline-flex items-center space-x-2 text-xs font-mono text-neutral-400 hover:text-amber-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Operations</span>
          </Link>
          <span className="text-xs font-mono text-neutral-400">
            Payment Method Settings
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        <div>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-white">
            Administrative Payment Configuration
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Configure legitimate bank transfer wire coordinates and cryptocurrency receiving addresses displayed to applicants.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          {/* Bank Transfer Configuration */}
          <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-5">
            <div className="flex items-center space-x-3 border-b border-neutral-800 pb-4">
              <Building2 className="w-5 h-5 text-amber-400" />
              <h2 className="font-cinzel text-lg font-bold text-white">
                Official Bank Transfer (Wire / ACH) Settings
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Beneficiary Account Holder *
                </label>
                <input
                  type="text"
                  required
                  value={bankHolder}
                  onChange={(e) => setBankHolder(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Financial Institution Name *
                </label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Account Number *
                </label>
                <input
                  type="text"
                  required
                  value={accNumber}
                  onChange={(e) => setAccNumber(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Routing / SWIFT Code *
                </label>
                <input
                  type="text"
                  required
                  value={routingSwift}
                  onChange={(e) => setRoutingSwift(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                Wire Instructions & Clearing Timeline
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>

          {/* Cryptocurrency Wallets Configuration */}
          <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-5">
            <div className="flex items-center space-x-3 border-b border-neutral-800 pb-4">
              <Coins className="w-5 h-5 text-amber-400" />
              <h2 className="font-cinzel text-lg font-bold text-white">
                Cryptocurrency Receiving Addresses
              </h2>
            </div>
            <p className="text-xs text-neutral-400">
              Addresses entered here are displayed vertically to applicants on the payment checkout screen.
            </p>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-neutral-400 mb-1 font-bold">
                  BTC (Bitcoin Mainnet) Address:
                </label>
                <input
                  type="text"
                  value={btcWallet}
                  onChange={(e) => setBtcWallet(e.target.value)}
                  placeholder="bc1q..."
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1 font-bold">
                  ETH (ERC-20 Ethereum) Address:
                </label>
                <input
                  type="text"
                  value={ethWallet}
                  onChange={(e) => setEthWallet(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1 font-bold">
                  SOL (Solana Mainnet) Address:
                </label>
                <input
                  type="text"
                  value={solWallet}
                  onChange={(e) => setSolWallet(e.target.value)}
                  placeholder="Solana address..."
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1 font-bold">
                  POL (Polygon POS) Address:
                </label>
                <input
                  type="text"
                  value={polWallet}
                  onChange={(e) => setPolWallet(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="btn-gold py-4 px-8 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>SAVE CONFIGURATION CHANGES</span>
              </>
            )}
          </button>
        </form>

        {/* Admin Password Change */}
        <form onSubmit={handleChangePassword} className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-5">
          <div className="flex items-center space-x-3 border-b border-neutral-800 pb-4">
            <LockKeyhole className="w-5 h-5 text-amber-400" />
            <h2 className="font-cinzel text-lg font-bold text-white">
              Admin Panel Password
            </h2>
          </div>
          <p className="text-xs text-neutral-400">
            Change the password that opens this admin panel. You will stay signed in on this device; other devices must sign in again with the new password.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                Current password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                New password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                Repeat new password *
              </label>
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full bg-[#10121a] border border-neutral-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={changePasswordMutation.isPending}
            className="btn-gold py-3 px-6 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {changePasswordMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>CHANGE ADMIN PASSWORD</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
