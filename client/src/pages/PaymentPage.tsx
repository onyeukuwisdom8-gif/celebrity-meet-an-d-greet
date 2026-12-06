import React, { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { trpc } from "../lib/trpc";
import {
  Building2,
  Coins,
  CreditCard,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  Clock,
  Loader2,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

// Flutterwave inline checkout (https://checkout.flutterwave.com/v3.js).
// Loaded on demand only when the fan picks "Pay by Card".
declare global {
  interface Window {
    FlutterwaveCheckout?: (config: {
      public_key: string;
      tx_ref: string;
      amount: number;
      currency: string;
      payment_options: string;
      customer: { email: string; name: string };
      customizations: { title: string; description: string };
      callback: (data: { transaction_id: string | number; tx_ref: string; status: string }) => void;
      onclose: () => void;
    }) => void;
  }
}

function loadFlutterwaveScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.FlutterwaveCheckout) return resolve();
    const src = "https://checkout.flutterwave.com/v3.js";
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Flutterwave checkout")));
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Flutterwave checkout"));
    document.body.appendChild(script);
  });
}

export default function PaymentPage() {
  const [, params] = useRoute("/payment/:refId");
  const [, setLocation] = useLocation();
  const refId = params?.refId || "";

  const [paymentMethod, setPaymentMethod] = useState<"BANK_TRANSFER" | "CRYPTOCURRENCY" | "CARD">("BANK_TRANSFER");
  const [selectedCryptoAsset, setSelectedCryptoAsset] = useState<string>("BTC");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);

  // Form details for verification submission
  const [payerBankName, setPayerBankName] = useState("");
  const [payerRefMemo, setPayerRefMemo] = useState("");
  const [txHash, setTxHash] = useState("");

  const applicationQuery = trpc.application.getByReference.useQuery(
    { referenceId: refId },
    { enabled: Boolean(refId) }
  );

  const paymentConfigQuery = trpc.payment.getConfig.useQuery();

  const submitPaymentMutation = trpc.payment.submitPayment.useMutation({
    onSuccess: () => {
      toast.success("Payment remittance submitted for administrative review.");
      applicationQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit payment details.");
    },
  });

  // Card payment: Flutterwave verifies the charge, then this records it as
  // confirmed. The server checks the transaction with Flutterwave directly.
  const verifyCardMutation = trpc.payment.verifyCardPayment.useMutation({
    onSuccess: () => {
      setCardBusy(false);
      toast.success("Card payment confirmed. Thank you!");
      applicationQuery.refetch();
    },
    onError: (err) => {
      setCardBusy(false);
      toast.error(err.message || "Card payment could not be confirmed.");
    },
  });

  const handleCardPayment = async () => {
    const publicKey = paymentConfigQuery.data?.flutterwavePublicKey;
    const app = applicationQuery.data?.application;
    const person = applicationQuery.data?.applicant;
    if (!publicKey || !app || !person?.email) return;
    // Binds this checkout to this application; the server rejects any
    // transaction whose reference does not start with this prefix.
    const txRef = `CMG-${app.referenceId}-${Date.now()}`;
    setCardBusy(true);
    try {
      await loadFlutterwaveScript();
      if (!window.FlutterwaveCheckout) throw new Error("Flutterwave checkout did not load.");
      window.FlutterwaveCheckout({
        public_key: publicKey,
        tx_ref: txRef,
        amount: Number(app.baseAmountUsd),
        currency: "USD",
        payment_options: "card",
        customer: { email: person.email, name: person.fullName || person.email },
        customizations: {
          title: "Celebrity Meet and Greet",
          description: `Payment for ${app.referenceId}`,
        },
        callback: (data) => {
          verifyCardMutation.mutate({
            referenceId: app.referenceId,
            transactionId: String(data.transaction_id),
            txRef: data.tx_ref || txRef,
          });
        },
        onclose: () => setCardBusy(false),
      });
    } catch {
      setCardBusy(false);
      toast.error("Could not open the card payment window. Please try again.");
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Card payments use the Flutterwave checkout, not this remittance form.
    if (paymentMethod === "CARD") return;
    if (paymentMethod === "CRYPTOCURRENCY" && !txHash.trim()) {
      toast.error("Please enter the transaction hash or wallet sending address for verification.");
      return;
    }

    const currentCrypto = paymentConfigQuery.data?.cryptoWallets.find(
      (c) => c.asset === selectedCryptoAsset
    );

    submitPaymentMutation.mutate({
      referenceId: refId,
      method: paymentMethod,
      cryptoAsset: paymentMethod === "CRYPTOCURRENCY" ? selectedCryptoAsset : undefined,
      cryptoNetwork: paymentMethod === "CRYPTOCURRENCY" ? currentCrypto?.network : undefined,
      cryptoWalletAddress: paymentMethod === "CRYPTOCURRENCY" ? currentCrypto?.walletAddress : undefined,
      txHash: paymentMethod === "CRYPTOCURRENCY" ? txHash.trim() : undefined,
      bankName: paymentMethod === "BANK_TRANSFER" ? payerBankName.trim() : undefined,
      payerReference: paymentMethod === "BANK_TRANSFER" ? payerRefMemo.trim() : undefined,
    });
  };

  if (applicationQuery.isLoading || paymentConfigQuery.isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
        <VisitorHeader />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </div>
        <VisitorFooter />
      </div>
    );
  }

  const appData = applicationQuery.data;
  if (!appData || !appData.application) {
    return (
      <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
        <VisitorHeader />
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
          <h2 className="text-xl font-bold font-cinzel text-white">Application Record Not Found</h2>
          <p className="text-neutral-400 text-xs mt-1">Reference ID: {refId}</p>
        </div>
        <VisitorFooter />
      </div>
    );
  }

  const { application, applicant, payments: existingPayments } = appData;
  const bankConfig = paymentConfigQuery.data?.bankDetails || {};
  const cryptoWallets = paymentConfigQuery.data?.cryptoWallets || [];
  const bankConfigured = Boolean(bankConfig.accountHolder && bankConfig.bank && bankConfig.accountNumber && bankConfig.routingSwift);
  const configuredCryptoWallets = cryptoWallets.filter((wallet) => Boolean(wallet.walletAddress));
  // Card appears only when the server can verify payments (public key + secret key set).
  const cardEnabled = Boolean(paymentConfigQuery.data?.cardEnabled);

  const latestPayment = existingPayments[0];
  const isSubmitted = latestPayment?.status === "submitted" || latestPayment?.status === "confirmed";

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Top Reference & Summary Banner */}
        <div className="card-luxury p-6 rounded-2xl border border-amber-500/30 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
              Application Reference Number
            </span>
            <div className="flex items-center space-x-2">
              <h1 className="font-mono text-xl sm:text-2xl font-black text-white">
                {application.referenceId}
              </h1>
              <button
                type="button"
                onClick={() => handleCopy(application.referenceId, "ref")}
                className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-amber-300"
              >
                {copiedKey === "ref" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Purpose: <strong className="text-white">{application.type === "FAN_CARD_APPLICATION" ? `Fan Card (${application.fanCardTier} Tier)` : application.meetAndGreetPackage}</strong>
            </p>
            {application.type === "MEET_AND_GREET" && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                <div className="rounded-lg bg-[#10121a] border border-neutral-800 px-3 py-2">
                  <span className="text-neutral-500 block uppercase">Selected Celebrity</span>
                  <strong className="text-white">{application.celebrityName}</strong>
                </div>
                <div className="rounded-lg bg-[#10121a] border border-neutral-800 px-3 py-2">
                  <span className="text-neutral-500 block uppercase">Experience</span>
                  <strong className="text-amber-300">{application.meetAndGreetPackage}</strong>
                </div>
                <div className="rounded-lg bg-[#10121a] border border-neutral-800 px-3 py-2">
                  <span className="text-neutral-500 block uppercase">Event Currency</span>
                  <strong className="text-white">{application.currencyCode}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="text-left sm:text-right font-mono">
            <span className="text-xs text-neutral-400 block">Total Due:</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-cinzel">
              ${Number(application.baseAmountUsd).toFixed(2)} USD
            </span>
            {application.currencyCode !== "USD" && (
              <span className="text-sm font-semibold text-amber-400 block">
                ≈ {application.currencyCode} {Number(application.convertedAmount).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* If Already Submitted or Confirmed */}
        {isSubmitted && (
          <div className="mb-8 p-6 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200">
            <div className="flex items-start space-x-3">
              <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base text-amber-300 mb-1">
                  Payment Remittance Status: {latestPayment.status.toUpperCase()}
                </h3>
                <p className="text-xs leading-relaxed text-neutral-300">
                  Your payment record (Reference: <strong>{latestPayment.paymentReference}</strong>) has been logged in the system. An administrator must verify and confirm the funds before your application can be officially approved.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => setLocation(`/status/${application.referenceId}`)}
                    className="btn-gold py-2.5 px-5 rounded-lg text-xs font-bold flex items-center space-x-2"
                  >
                    <span>Go to Application Tracker & Concierge Chat</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Method Selector & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Method Tabs */}
            <div className={`grid gap-4 ${cardEnabled ? "grid-cols-3" : "grid-cols-2"}`}>
              <button
                type="button"
                onClick={() => setPaymentMethod("BANK_TRANSFER")}
                className={`p-4 rounded-xl border flex items-center justify-center space-x-3 text-sm font-bold transition-all cursor-pointer ${
                  paymentMethod === "BANK_TRANSFER"
                    ? "bg-[#181a24] border-amber-400 text-white shadow-md shadow-amber-500/10"
                    : "bg-[#0f1118] border-neutral-800 text-neutral-400 hover:text-white"
                }`}
              >
                <Building2 className="w-5 h-5 text-amber-400" />
                <span>Bank Transfer (Wire / ACH)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("CRYPTOCURRENCY")}
                className={`p-4 rounded-xl border flex items-center justify-center space-x-3 text-sm font-bold transition-all cursor-pointer ${
                  paymentMethod === "CRYPTOCURRENCY"
                    ? "bg-[#181a24] border-amber-400 text-white shadow-md shadow-amber-500/10"
                    : "bg-[#0f1118] border-neutral-800 text-neutral-400 hover:text-white"
                }`}
              >
                <Coins className="w-5 h-5 text-amber-400" />
                <span>Cryptocurrency</span>
              </button>

              {cardEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CARD")}
                  className={`p-4 rounded-xl border flex items-center justify-center space-x-3 text-sm font-bold transition-all cursor-pointer ${
                    paymentMethod === "CARD"
                      ? "bg-[#181a24] border-amber-400 text-white shadow-md shadow-amber-500/10"
                      : "bg-[#0f1118] border-neutral-800 text-neutral-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <span>Pay by Card</span>
                </button>
              )}
            </div>

            {/* TAB 1: BANK TRANSFER DETAILS */}
            {paymentMethod === "BANK_TRANSFER" && (
              <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
                {!bankConfigured ? (
                  <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-100 leading-relaxed">
                    <strong className="text-amber-300 block mb-1">Bank Transfer Not Yet Configured</strong>
                    An authorized CELEBRITY MEET administrator must enter verified bank transfer coordinates before applicants can remit using this method. No banking information is displayed until it is officially configured.
                  </div>
                ) : <>
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white mb-1">
                    Administrator-Configured Wire Details
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Remit funds directly to the official entertainment escrow account below.
                  </p>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3.5 rounded-xl bg-[#10121a] border border-neutral-800 flex justify-between items-center">
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase">Account Holder</span>
                      <span className="text-white font-bold">{bankConfig.accountHolder}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bankConfig.accountHolder, "holder")}
                      className="text-neutral-400 hover:text-amber-400 p-1"
                    >
                      {copiedKey === "holder" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#10121a] border border-neutral-800 flex justify-between items-center">
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase">Financial Institution</span>
                      <span className="text-white font-bold">{bankConfig.bank}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#10121a] border border-neutral-800 flex justify-between items-center">
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase">Account Number</span>
                      <span className="text-amber-300 font-bold">{bankConfig.accountNumber}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bankConfig.accountNumber, "acc")}
                      className="text-neutral-400 hover:text-amber-400 p-1"
                    >
                      {copiedKey === "acc" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#10121a] border border-neutral-800 flex justify-between items-center">
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase">Routing / SWIFT Code</span>
                      <span className="text-white font-bold">{bankConfig.routingSwift}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bankConfig.routingSwift, "swift")}
                      className="text-neutral-400 hover:text-amber-400 p-1"
                    >
                      {copiedKey === "swift" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex justify-between items-center">
                    <div>
                      <span className="text-amber-300 block text-[10px] uppercase font-bold">Mandatory Memo / Reference</span>
                      <span className="text-white font-black text-sm tracking-wide">{application.referenceId}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(application.referenceId, "memo")}
                      className="text-amber-400 hover:text-white p-1"
                    >
                      {copiedKey === "memo" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800/80 text-xs text-neutral-400">
                  <span className="font-semibold text-neutral-300 block mb-1">Official Instructions:</span>
                  {bankConfig.instructions}
                </div>
                </>}
              </div>
            )}

            {/* TAB 2: CRYPTOCURRENCY DETAILS */}
            {paymentMethod === "CRYPTOCURRENCY" && (
              <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
                {configuredCryptoWallets.length === 0 ? (
                  <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-100 leading-relaxed">
                    <strong className="text-amber-300 block mb-1">Cryptocurrency Not Yet Configured</strong>
                    An authorized administrator must configure verified receiving addresses for BTC, ETH, SOL, or POL before this payment method is available. No wallet address is fabricated or displayed.
                  </div>
                ) : <>
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white mb-1">
                    Supported Digital Assets
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Remit exact equivalent to one of the vertically arranged administrator wallet addresses.
                  </p>
                </div>

                {/* Vertical Crypto Wallets display as required */}
                <div className="space-y-4">
                  {configuredCryptoWallets.map((wallet) => {
                    const isSelected = selectedCryptoAsset === wallet.asset;

                    return (
                      <div
                        key={wallet.asset}
                        onClick={() => setSelectedCryptoAsset(wallet.asset)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#161822] border-amber-400/80 shadow-[0_4px_20px_rgba(212,175,55,0.15)]"
                            : "bg-[#0f1118] border-neutral-800 hover:border-neutral-700"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-sm text-white font-cinzel">{wallet.name}</span>
                            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              {wallet.asset}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-neutral-400">
                            Network: <strong className="text-neutral-200">{wallet.network}</strong>
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0a0b10] border border-neutral-800/80 font-mono text-xs">
                          <span className="text-neutral-300 truncate max-w-sm sm:max-w-md select-all">
                            {wallet.walletAddress}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(wallet.walletAddress, wallet.asset);
                            }}
                            className="ml-2 text-neutral-400 hover:text-amber-400 p-1"
                          >
                            {copiedKey === wallet.asset ? (
                              <Check className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                </>}
              </div>
            )}

            {/* TAB 3: PAY BY CARD (Flutterwave) */}
            {paymentMethod === "CARD" && (
              <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white mb-1">
                    Pay Securely by Card
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Pay ${Number(application.baseAmountUsd).toFixed(2)} USD with your card through Flutterwave's secure checkout. Your card details never touch this site — they are entered only on Flutterwave's payment page. Once the payment is confirmed, your application moves forward automatically; no remittance note is needed.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 font-mono text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Amount due:</span>
                    <span className="text-white font-bold">${Number(application.baseAmountUsd).toFixed(2)} USD</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Reference:</span>
                    <span className="text-amber-300 font-bold">{application.referenceId}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCardPayment}
                  disabled={cardBusy || verifyCardMutation.isPending || isSubmitted}
                  className="btn-gold w-full py-4 px-6 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold tracking-wide cursor-pointer disabled:opacity-60"
                >
                  {cardBusy || verifyCardMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{verifyCardMutation.isPending ? "Confirming your payment..." : "Opening secure checkout..."}</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>PAY ${Number(application.baseAmountUsd).toFixed(2)} WITH CARD</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-neutral-500 leading-relaxed flex items-start space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Protected by Flutterwave. If the payment does not go through, nothing is charged and you can try again or use bank transfer or cryptocurrency instead.</span>
                </p>
              </div>
            )}

            {/* Submission Form for Remittance Proof */}
            {paymentMethod !== "CARD" && (
            <form onSubmit={handlePaymentSubmit} className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-5">
              <h3 className="font-cinzel text-base font-bold text-white">
                Submit Remittance Notification
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                After sending your wire or cryptocurrency transfer, notify the administration to initiate transaction verification.
              </p>

              {paymentMethod === "BANK_TRANSFER" ? (
                <>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                      Originating Bank Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Barclays, Citibank, Deutsche Bank"
                      value={payerBankName}
                      onChange={(e) => setPayerBankName(e.target.value)}
                      className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-xs text-white placeholder-neutral-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                      Wire Reference / Payer Memo
                    </label>
                    <input
                      type="text"
                      placeholder="Memo or confirmation number provided by your bank"
                      value={payerRefMemo}
                      onChange={(e) => setPayerRefMemo(e.target.value)}
                      className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-xs text-white placeholder-neutral-600 focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                    Transaction Hash / TXID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 0x8a92... or Bitcoin txid"
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl py-3 px-4 text-xs text-white font-mono placeholder-neutral-600 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitPaymentMutation.isPending || (paymentMethod === "BANK_TRANSFER" ? !bankConfigured : configuredCryptoWallets.length === 0)}
                className="btn-gold w-full py-4 px-6 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold tracking-wide cursor-pointer disabled:opacity-60"
              >
                {submitPaymentMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting Remittance Record...</span>
                  </>
                ) : (
                  <>
                    <span>I HAVE COMPLETED THIS PAYMENT</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            )}
          </div>

          {/* Sidebar Summary & Policies */}
          <div className="space-y-6">
            <div className="card-luxury p-6 rounded-2xl border border-neutral-800 space-y-4">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
                Verification Protocol
              </span>
              <h4 className="font-cinzel text-base font-bold text-white">
                Payment Status Guidelines
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Payments are not automatically confirmed. Every manual transfer is audited by an authorized concierge officer before credentials or event allocations are unlocked.
              </p>

              <div className="pt-4 border-t border-neutral-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Applicant:</span>
                  <span className="text-white font-semibold">{applicant?.fullName || applicant?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Country:</span>
                  <span className="text-amber-300">{application.countryCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Application Status:</span>
                  <span className="text-amber-400 font-bold uppercase">{application.status}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-800">
                <button
                  onClick={() => setLocation(`/status/${application.referenceId}`)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#141722] hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-neutral-300 hover:text-white transition-all text-center block"
                >
                  View Status & Concierge Messages
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <VisitorFooter />
    </div>
  );
}
