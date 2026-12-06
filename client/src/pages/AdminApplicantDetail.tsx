import React, { useEffect, useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { trpc } from "../lib/trpc";
import FanCardVisual from "../components/FanCardVisual";
import {
  ShieldCheck,
  CreditCard,
  Building2,
  Coins,
  ArrowLeft,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCcw,
  Ban,
  QrCode,
  Upload,
  ImageIcon
} from "lucide-react";
import { toast } from "sonner";

export default function AdminApplicantDetail() {
  const [, params] = useRoute("/cme-operations-console-7f4d9a2c/application/:id");
  const [, setLocation] = useLocation();
  const applicationId = Number(params?.id || 0);

  const [adminNotes, setAdminNotes] = useState("");
  const [selectedTier, setSelectedTier] = useState<"PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL">("PREMIUM");
  const [messageReply, setMessageReply] = useState("");
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [artworkPositionX, setArtworkPositionX] = useState(50);
  const [artworkPositionY, setArtworkPositionY] = useState(50);

  const detailQuery = trpc.admin.getApplicationDetail.useQuery(
    { applicationId },
    { enabled: !isNaN(applicationId) && applicationId > 0, refetchInterval: 8000 }
  );

  useEffect(() => {
    const loadedFanCard = detailQuery.data?.fanCard;
    if (loadedFanCard) {
      setArtworkPositionX(loadedFanCard.artworkPositionX ?? 50);
      setArtworkPositionY(loadedFanCard.artworkPositionY ?? 50);
    }
  }, [detailQuery.data?.fanCard?.fanCardId, detailQuery.data?.fanCard?.artworkPositionX, detailQuery.data?.fanCard?.artworkPositionY]);

  const generateIdMutation = trpc.admin.generateFanCardId.useMutation({
    onSuccess: (card) => {
      toast.success(`Official Fan Card ID ${card.fanCardId} generated successfully!`);
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to generate Fan Card ID.");
    },
  });

  const generateQrMutation = trpc.admin.generateFanCardQr.useMutation({
    onSuccess: () => {
      toast.success("Unique Fan Card QR Code generated.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to generate Fan Card QR Code.");
    },
  });

  const uploadArtworkMutation = trpc.admin.uploadFanCardArtwork.useMutation({
    onSuccess: () => {
      setArtworkFile(null);
      toast.success("Fan Card artwork assigned successfully.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to upload Fan Card artwork.");
    },
  });

  const uploadQrMutation = trpc.admin.uploadFanCardQrCode.useMutation({
    onSuccess: () => {
      setQrFile(null);
      toast.success("Fan Card QR Code assigned successfully.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to upload Fan Card QR Code.");
    },
  });

  const updateCardMutation = trpc.admin.updateFanCard.useMutation({
    onSuccess: (card) => {
      toast.success(`Fan Card status updated to ${card.status.toUpperCase()}`);
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update Fan Card.");
    },
  });

  const saveArtworkPositionMutation = trpc.admin.updateFanCard.useMutation({
    onSuccess: () => {
      toast.success("Artwork positioning saved.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save artwork positioning.");
    },
  });

  const updatePaymentMutation = trpc.admin.updatePaymentStatus.useMutation({
    onSuccess: () => {
      toast.success("Payment status updated.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update payment.");
    },
  });

  const replyMessageMutation = trpc.admin.replyMessage.useMutation({
    onSuccess: () => {
      setMessageReply("");
      toast.success("Message dispatched to applicant.");
      detailQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send message.");
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="min-h-screen bg-[#08090d] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    );
  }

  const data = detailQuery.data;
  if (!data || !data.application) {
    return (
      <div className="min-h-screen bg-[#08090d] text-white flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-10 h-10 text-red-400 mb-2" />
        <h2 className="text-lg font-cinzel font-bold">Applicant Record Not Found</h2>
        <Link href="/cme-operations-console-7f4d9a2c" className="text-amber-400 text-xs mt-3 underline">
          Return to Admin Dashboard
        </Link>
      </div>
    );
  }

  const { application, applicant, payments, messages, fanCard } = data;

  const handleGenerateId = () => {
    const tierToIssue = (application.fanCardTier as "PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL") || selectedTier;
    generateIdMutation.mutate({
      applicationId: application.id,
      tier: tierToIssue,
      adminNotes: adminNotes || undefined,
    });
  };

  const handleUpdateCardStatus = (status: "active" | "pending" | "expired" | "revoked") => {
    if (!fanCard) return;
    updateCardMutation.mutate({
      fanCardId: fanCard.fanCardId,
      status,
    });
  };

  const handleGenerateQr = () => {
    if (!fanCard) return;
    generateQrMutation.mutate({ fanCardId: fanCard.fanCardId });
  };

  const handleArtworkUpload = () => {
    if (!fanCard || !artworkFile) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"] as const;
    if (!allowedTypes.includes(artworkFile.type as (typeof allowedTypes)[number])) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (artworkFile.size > 5 * 1024 * 1024) {
      toast.error("Artwork must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const dataBase64 = dataUrl.split(",", 2)[1];
      if (!dataBase64) {
        toast.error("Could not read that artwork file.");
        return;
      }
      uploadArtworkMutation.mutate({
        fanCardId: fanCard.fanCardId,
        fileName: artworkFile.name,
        mimeType: artworkFile.type as "image/jpeg" | "image/png" | "image/webp",
        dataBase64,
      });
    };
    reader.onerror = () => toast.error("Could not read that artwork file.");
    reader.readAsDataURL(artworkFile);
  };

  const handleQrUpload = () => {
    if (!fanCard || !qrFile) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"] as const;
    if (!allowedTypes.includes(qrFile.type as (typeof allowedTypes)[number])) {
      toast.error("Choose a JPG, PNG, or WEBP QR image.");
      return;
    }
    if (qrFile.size > 5 * 1024 * 1024) {
      toast.error("QR Code image must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const dataBase64 = dataUrl.split(",", 2)[1];
      if (!dataBase64) {
        toast.error("Could not read that QR image.");
        return;
      }
      uploadQrMutation.mutate({
        fanCardId: fanCard.fanCardId,
        fileName: qrFile.name,
        mimeType: qrFile.type as "image/jpeg" | "image/png" | "image/webp",
        dataBase64,
      });
    };
    reader.onerror = () => toast.error("Could not read that QR image.");
    reader.readAsDataURL(qrFile);
  };

  const handleSaveArtworkPosition = () => {
    if (!fanCard) return;
    saveArtworkPositionMutation.mutate({
      fanCardId: fanCard.fanCardId,
      artworkPositionX,
      artworkPositionY,
    });
  };

  const handleUpdatePayment = (paymentId: number, status: "confirmed" | "rejected" | "failed") => {
    updatePaymentMutation.mutate({
      paymentId,
      status,
    });
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageReply.trim()) return;
    replyMessageMutation.mutate({
      applicationId: application.id,
      messageText: messageReply.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f1f3f7] flex flex-col font-sans">
      {/* Top Bar */}
      <header className="border-b border-neutral-800 bg-[#0d0f17] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/cme-operations-console-7f4d9a2c" className="inline-flex items-center space-x-2 text-xs font-mono text-neutral-400 hover:text-amber-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Applications</span>
          </Link>
          <span className="text-xs font-mono text-neutral-500">
            Dossier: <strong className="text-white">{application.referenceId}</strong>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Dossier Header */}
        <div className="card-luxury p-6 rounded-2xl border border-neutral-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <h1 className="font-cinzel text-2xl font-black text-white">
                {applicant?.fullName || "Applicant"}
              </h1>
              <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                application.status === "approved" ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" :
                application.status === "under_review" ? "bg-amber-500/10 border-amber-500/40 text-amber-400" :
                "bg-neutral-800 border-neutral-700 text-neutral-300"
              }`}>
                {application.status}
              </span>
            </div>
            <p className="text-xs font-mono text-neutral-400">
              Email: <strong className="text-neutral-200">{applicant?.email}</strong> • Country: <strong className="text-amber-300">{applicant?.countryName} ({applicant?.countryCode})</strong>
            </p>
          </div>

          <div className="text-left md:text-right font-mono text-xs">
            <div className="text-neutral-400">Application Type:</div>
            <div className="font-bold text-white text-sm">
              {application.type === "FAN_CARD_APPLICATION" ? "Official Fan Card Application" : "Meet & Greet Booking"}
            </div>
            <div className="text-amber-400 font-semibold mt-0.5">
              ${Number(application.baseAmountUsd).toFixed(0)} USD ({application.currencyCode} {Number(application.convertedAmount).toFixed(2)})
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Dossier Details & Fan Card Management */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Dedicated FAN CARD Section (Strictly Required) */}
            <div className="card-luxury p-8 rounded-2xl border border-amber-500/40 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-white">
                      Official Fan Card Management
                    </h2>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Central Registry Issuance & Governance
                    </span>
                  </div>
                </div>
              </div>

              {!fanCard ? (
                /* No Fan Card Issued -> Show Required Admin Button */
                <div className="p-6 rounded-xl bg-[#12141c] border border-neutral-800 space-y-4">
                  <div className="flex items-center space-x-2 text-neutral-400 text-sm">
                    <AlertCircle className="w-5 h-5 text-amber-400" />
                    <span className="font-bold text-white">No Fan Card Issued</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    This applicant does not yet possess an active or registered Fan Card ID. The visitor cannot generate an ID. You must verify the remittance below and issue an official credential.
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
                    <button
                      onClick={handleGenerateId}
                      disabled={generateIdMutation.isPending}
                      className="btn-gold w-full sm:w-auto py-3.5 px-6 rounded-xl text-xs font-bold tracking-wider flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
                    >
                      {generateIdMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>GENERATE FAN CARD ID</span>
                        </>
                      )}
                    </button>
                    <span className="text-[11px] font-mono text-neutral-500">
                      Will issue tier: <strong className="text-amber-400">{application.fanCardTier || "STANDARD"}</strong>
                    </span>
                  </div>
                </div>
              ) : (
                /* Fan Card Exists -> Display Details and Admin Controls */
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/30 to-[#12141c] border border-amber-400/40 font-mono text-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">Official Fan Card ID</span>
                        <span className="text-2xl font-black text-amber-300 select-all tracking-wider font-cinzel">
                          {fanCard.fanCardId}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">Current Status</span>
                        <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${
                          fanCard.status === "active" ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300" :
                          fanCard.status === "expired" ? "bg-neutral-800 border-neutral-700 text-neutral-400" :
                          fanCard.status === "revoked" ? "bg-red-500/20 border-red-500/50 text-red-300" :
                          "bg-amber-500/20 border-amber-500/50 text-amber-300"
                        }`}>
                          {fanCard.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px]">
                      <div>
                        <span className="text-neutral-500 block">Holder:</span>
                        <span className="text-white font-semibold">{fanCard.holderName}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Tier:</span>
                        <span className="text-amber-400 font-bold">{fanCard.tier}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Country:</span>
                        <span className="text-white font-semibold">{fanCard.countryCode}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Expires:</span>
                        <span className="text-white font-semibold">
                          {fanCard.expiresAt ? new Date(fanCard.expiresAt).toLocaleDateString() : "Never"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <FanCardVisual card={fanCard} />

                  {/* Admin-only URL and QR controls. These fields are never returned by visitor procedures. */}
                  <div className="p-5 rounded-xl bg-[#10121a] border border-amber-500/25 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-cinzel text-sm font-bold text-white">Fan Card URL</h3>
                        <p className="text-[11px] text-neutral-500 mt-1">Internal administrator value for this Fan Card only.</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateQr}
                        disabled={generateQrMutation.isPending}
                        className="btn-gold py-2 px-3 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {generateQrMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <QrCode className="w-3.5 h-3.5" />}
                        <span>{fanCard.fanCardUrl ? "REGENERATE QR CODE" : "GENERATE QR CODE"}</span>
                      </button>
                    </div>
                    <div className="p-3 rounded-lg bg-[#090b10] border border-neutral-800 font-mono text-[11px] text-neutral-300 break-all select-all">
                      {fanCard.fanCardUrl || "Not generated yet — use Generate QR Code."}
                    </div>
                    {fanCard.qrCodeDataUrl && (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="rounded-xl bg-white p-2">
                          <img src={fanCard.qrCodeDataUrl} alt={`QR Code for ${fanCard.fanCardId}`} className="w-36 h-36" />
                        </div>
                        <div className="text-[11px] text-neutral-400 leading-relaxed max-w-sm">
                          This QR code resolves only to <strong className="text-white">{fanCard.fanCardId}</strong> and opens the existing Fan Card verification experience. The URL and token are restricted to administrator responses.
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-5 rounded-xl bg-[#10121a] border border-amber-500/25 space-y-4">
                    <div className="flex items-center space-x-2">
                      <QrCode className="w-4 h-4 text-amber-400" />
                      <div>
                        <h3 className="font-cinzel text-sm font-bold text-white">Dedicated QR Code</h3>
                        <p className="text-[11px] text-neutral-500 mt-1">Upload the QR image for this individual Fan Card. It will appear in the card’s QR Code area.</p>
                      </div>
                    </div>
                    {fanCard.qrCodeDataUrl && (
                      <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-white p-2">
                          <img src={fanCard.qrCodeDataUrl} alt={`Assigned QR Code for ${fanCard.fanCardId}`} className="w-28 h-28 object-contain" />
                        </div>
                        <span className="text-[11px] text-neutral-400">Current QR image assigned to this card.</span>
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                      <label className="flex-1 cursor-pointer rounded-lg border border-dashed border-neutral-600 bg-[#090b10] px-3 py-3 text-xs text-neutral-300 hover:border-amber-400/70 transition-colors">
                        <span className="block truncate">{qrFile?.name || "Choose QR Code image…"}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={(event) => setQrFile(event.target.files?.[0] || null)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleQrUpload}
                        disabled={!qrFile || uploadQrMutation.isPending}
                        className="btn-gold py-3 px-4 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        {uploadQrMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>ASSIGN QR CODE</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-[#10121a] border border-neutral-800 space-y-4">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <div>
                        <h3 className="font-cinzel text-sm font-bold text-white">Assigned Fan Card Artwork</h3>
                        <p className="text-[11px] text-neutral-500 mt-1">Upload a JPG, PNG, or WEBP image up to 5 MB for this card.</p>
                      </div>
                    </div>
                    {fanCard.artworkUrl && (
                      <img
                        src={fanCard.artworkUrl}
                        alt={`Assigned artwork for ${fanCard.fanCardId}`}
                        className="w-full max-h-48 object-cover rounded-lg border border-neutral-700"
                      />
                    )}
                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                      <label className="flex-1 cursor-pointer rounded-lg border border-dashed border-neutral-600 bg-[#090b10] px-3 py-3 text-xs text-neutral-300 hover:border-amber-400/70 transition-colors">
                        <span className="block truncate">{artworkFile?.name || "Choose artwork image…"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(event) => setArtworkFile(event.target.files?.[0] || null)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleArtworkUpload}
                        disabled={!artworkFile || uploadArtworkMutation.isPending}
                        className="btn-gold py-3 px-4 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        {uploadArtworkMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>ASSIGN ARTWORK</span>
                      </button>
                    </div>
                    <div className="rounded-lg border border-neutral-800 bg-[#090b10] p-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-200">Portrait Crop & Position</h4>
                        <p className="text-[11px] text-neutral-500 mt-1">Adjust the artwork focal point used inside the existing portrait panel.</p>
                      </div>
                      {fanCard.artworkUrl && (
                        <div className="mx-auto aspect-[4/3] max-w-sm overflow-hidden rounded-lg border border-neutral-700 bg-neutral-900">
                          <img
                            src={fanCard.artworkUrl}
                            alt="Artwork crop preview"
                            className="h-full w-full object-cover"
                            style={{ objectPosition: `${artworkPositionX}% ${artworkPositionY}%` }}
                          />
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="text-[11px] text-neutral-300">
                          Horizontal position: <strong className="text-amber-300">{artworkPositionX}%</strong>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={artworkPositionX}
                            onChange={(event) => setArtworkPositionX(Number(event.target.value))}
                            className="mt-2 w-full accent-amber-400"
                          />
                        </label>
                        <label className="text-[11px] text-neutral-300">
                          Vertical position: <strong className="text-amber-300">{artworkPositionY}%</strong>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={artworkPositionY}
                            onChange={(event) => setArtworkPositionY(Number(event.target.value))}
                            className="mt-2 w-full accent-amber-400"
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveArtworkPosition}
                        disabled={saveArtworkPositionMutation.isPending}
                        className="border border-amber-500/50 text-amber-300 hover:bg-amber-500/10 py-2.5 px-4 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        {saveArtworkPositionMutation.isPending ? "SAVING POSITION…" : "SAVE CROP POSITION"}
                      </button>
                    </div>
                  </div>

                  {/* Admin Editing Controls (Save Changes / Change Status / Revoke / Renew) */}
                  <div className="space-y-3">
                    <h3 className="font-cinzel text-xs font-bold uppercase tracking-wider text-neutral-300">
                      Governance & Lifecycle Actions
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateCardStatus("active")}
                        disabled={updateCardMutation.isPending || fanCard.status === "active"}
                        className="px-4 py-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold transition-all disabled:opacity-40 cursor-pointer"
                      >
                        Set Active / Approved
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateCardStatus("pending")}
                        disabled={updateCardMutation.isPending || fanCard.status === "pending"}
                        className="px-4 py-2 rounded-lg bg-amber-950/60 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold transition-all disabled:opacity-40 cursor-pointer"
                      >
                        Set Pending Review
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateCardStatus("expired")}
                        disabled={updateCardMutation.isPending || fanCard.status === "expired"}
                        className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 text-xs font-mono font-bold transition-all disabled:opacity-40 cursor-pointer"
                      >
                        Mark Expired
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateCardStatus("revoked")}
                        disabled={updateCardMutation.isPending || fanCard.status === "revoked"}
                        className="px-4 py-2 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 text-xs font-mono font-bold transition-all disabled:opacity-40 cursor-pointer flex items-center space-x-1"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Revoke Credential</span>
                      </button>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-500 block">
                      Changes persist immediately to the database and directly govern visitor-side Fan Card verification and Meet & Greet gating.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Payments & Remittance Audit */}
            <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <h2 className="font-cinzel text-lg font-bold text-white">
                  Payment Audit & Remittance Verification
                </h2>
                <span className="text-xs font-mono text-neutral-400">
                  {payments.length} Transaction Records
                </span>
              </div>

              {payments.length === 0 ? (
                <p className="text-xs font-mono text-neutral-500 py-4">
                  No payment record logged by applicant yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="p-5 rounded-xl bg-[#10121a] border border-neutral-800 space-y-3 font-mono text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800/80 pb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-sm">{p.paymentReference}</span>
                          <span className="text-neutral-400 text-[11px]">({p.method})</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-amber-400 font-bold">
                            {p.currency} {Number(p.amountCharged).toFixed(2)}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            p.status === "confirmed" ? "bg-emerald-500/20 text-emerald-300" :
                            p.status === "submitted" ? "bg-amber-500/20 text-amber-300" :
                            "bg-neutral-800 text-neutral-400"
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>

                      {p.method === "BANK_TRANSFER" ? (
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-400">
                          <div>Originating Bank: <strong className="text-white">{p.bankName || "N/A"}</strong></div>
                          <div>Wire Memo: <strong className="text-white">{p.payerReference || "N/A"}</strong></div>
                        </div>
                      ) : (
                        <div className="space-y-1 text-[11px] text-neutral-400">
                          <div>Asset: <strong className="text-amber-400">{p.cryptoAsset}</strong> ({p.cryptoNetwork})</div>
                          <div className="truncate">TXID / Wallet: <span className="text-neutral-200 select-all">{p.txHash || "N/A"}</span></div>
                        </div>
                      )}

                      {/* Payment Action Buttons */}
                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdatePayment(p.id, "confirmed")}
                          disabled={updatePaymentMutation.isPending || p.status === "confirmed"}
                          className="px-3 py-1.5 rounded bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold cursor-pointer disabled:opacity-40"
                        >
                          Confirm Remittance
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdatePayment(p.id, "rejected")}
                          disabled={updatePaymentMutation.isPending || p.status === "rejected"}
                          className="px-3 py-1.5 rounded bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 text-[11px] font-bold cursor-pointer disabled:opacity-40"
                        >
                          Reject Payment
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: Complete Details & Concierge Messaging */}
          <div className="space-y-8">
            {/* Dossier Snapshot */}
            <div className="card-luxury p-6 rounded-2xl border border-neutral-800 space-y-3 text-xs font-mono">
              <h3 className="font-cinzel text-sm font-bold text-white border-b border-neutral-800 pb-2">
                Dossier Metadata
              </h3>
              <div className="space-y-2 text-neutral-400">
                <div className="flex justify-between">
                  <span>Reference ID:</span>
                  <span className="text-white font-bold">{application.referenceId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Applicant ID:</span>
                  <span className="text-neutral-300">{applicant?.applicantUid}</span>
                </div>
                <div className="flex justify-between">
                  <span>Country:</span>
                  <span className="text-amber-300">{application.countryCode}</span>
                </div>
                <div className="flex justify-between">
                  <span>Currency:</span>
                  <span className="text-amber-300">{application.currencyCode}</span>
                </div>
                {application.celebrityName && (
                  <div className="flex justify-between">
                    <span>Celebrity:</span>
                    <span className="text-white font-semibold">{application.celebrityName}</span>
                  </div>
                )}
                {application.celebrityCategory && (
                  <div className="flex justify-between">
                    <span>Category:</span>
                    <span className="text-amber-400">{application.celebrityCategory}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span className="text-neutral-300">{new Date(application.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Messaging System with Applicant */}
            <div className="card-luxury p-6 rounded-2xl border border-neutral-800 space-y-4">
              <h3 className="font-cinzel text-sm font-bold text-white border-b border-neutral-800 pb-2 flex items-center justify-between">
                <span>Applicant Messages</span>
                <span className="text-[10px] font-mono text-neutral-400">{messages.length} Messages</span>
              </h3>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 text-xs">
                {messages.length === 0 ? (
                  <p className="text-neutral-500 text-center py-4 text-[11px]">No messages exchanged.</p>
                ) : (
                  messages.map((m) => {
                    const isAdmin = m.sender === "admin";
                    return (
                      <div
                        key={m.id}
                        className={`p-3 rounded-lg ${
                          isAdmin
                            ? "bg-amber-950/20 border border-amber-500/30 text-amber-100"
                            : "bg-[#141622] border border-neutral-800 text-neutral-200"
                        }`}
                      >
                        <div className="flex justify-between text-[10px] font-mono mb-1 text-neutral-400">
                          <span className={isAdmin ? "text-amber-400 font-bold" : "text-neutral-300"}>
                            {m.senderName || (isAdmin ? "Admin Concierge" : "Applicant")}
                          </span>
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">{m.messageText}</p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleReply} className="space-y-2 pt-2">
                <textarea
                  rows={2}
                  placeholder="Type official reply to applicant..."
                  value={messageReply}
                  onChange={(e) => setMessageReply(e.target.value)}
                  className="w-full bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-lg p-2 text-xs text-white placeholder-neutral-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={replyMessageMutation.isPending || !messageReply.trim()}
                  className="btn-gold w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Concierge Response</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
