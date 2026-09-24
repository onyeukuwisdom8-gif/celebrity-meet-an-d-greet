import React, { useRef, useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import FanCardVisual from "../components/FanCardVisual";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { trpc } from "../lib/trpc";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Send,
  Loader2,
  ArrowRight,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  Download,
  FileText
} from "lucide-react";
import { toast } from "sonner";

export default function ApplicationStatus() {
  const [, params] = useRoute("/status/:refId");
  const [, setLocation] = useLocation();
  const [searchRef, setSearchRef] = useState(params?.refId || "");
  const currentRef = params?.refId || "";

  const [messageText, setMessageText] = useState("");
  const fanCardRef = useRef<HTMLDivElement>(null);
  const [downloadFormat, setDownloadFormat] = useState<"png" | "pdf" | null>(null);

  const applicationQuery = trpc.application.getByReference.useQuery(
    { referenceId: currentRef },
    { enabled: Boolean(currentRef), refetchInterval: 10000 }
  );

  const sendMessageMutation = trpc.application.sendMessage.useMutation({
    onSuccess: () => {
      setMessageText("");
      toast.success("Message sent to administrator concierge.");
      applicationQuery.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send message.");
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchRef.trim()) {
      setLocation(`/status/${searchRef.trim().toUpperCase()}`);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate({
      referenceId: currentRef,
      messageText: messageText.trim(),
    });
  };

  const handleDownloadFanCard = async (format: "png" | "pdf") => {
    if (!fanCardRef.current || !appData?.fanCard) return;
    setDownloadFormat(format);
    try {
      const dataUrl = await toPng(fanCardRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "#062442",
      });
      const fileBase = `${appData.fanCard.fanCardId}-fan-card`;

      if (format === "png") {
        const link = document.createElement("a");
        link.download = `${fileBase}.png`;
        link.href = dataUrl;
        link.click();
      } else {
        const pageWidth = 1200;
        const pageHeight = Math.round(pageWidth / 1.78);
        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "px",
          format: [pageWidth, pageHeight],
          hotfixes: ["px_scaling"],
        });
        pdf.addImage(dataUrl, "PNG", 0, 0, pageWidth, pageHeight, undefined, "FAST");
        pdf.save(`${fileBase}.pdf`);
      }
      toast.success(`Fan Card ${format.toUpperCase()} download started.`);
    } catch (error) {
      console.error("Fan Card export failed", error);
      toast.error("Could not export the Fan Card. Please try again.");
    } finally {
      setDownloadFormat(null);
    }
  };

  const appData = applicationQuery.data;

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Search header if no ref or to switch */}
        <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-white">
              Application Tracker & Concierge
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Monitor verification progress, official credential issuances, and administrator messages.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex w-full sm:w-auto space-x-2">
            <input
              type="text"
              placeholder="e.g. CM-FC-123456"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              className="bg-[#10121a] border border-neutral-700 rounded-lg px-3 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="btn-gold px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
            >
              Track
            </button>
          </form>
        </div>

        {!currentRef ? (
          <div className="card-luxury p-12 rounded-2xl text-center max-w-lg mx-auto">
            <MessageSquare className="w-12 h-12 text-amber-400/80 mx-auto mb-4" />
            <h2 className="font-cinzel text-xl font-bold text-white mb-2">Track Your Application</h2>
            <p className="text-xs text-neutral-400 mb-6">
              Enter your Application Reference ID (e.g. CM-FC-XXXXXX or CM-MG-XXXXXX) to view status, official fan credentials, and concierge correspondence.
            </p>
            <Link href="/apply">
              <span className="btn-gold py-3 px-6 rounded-xl text-xs font-bold inline-flex items-center space-x-2">
                <span>Start New Application</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        ) : applicationQuery.isLoading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
          </div>
        ) : !appData || !appData.application ? (
          <div className="card-luxury p-10 rounded-2xl text-center border-red-500/30">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold font-cinzel text-white">Application Record Not Found</h2>
            <p className="text-xs text-neutral-400 mt-1">Reference: {currentRef}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Status Summary Card */}
            <div className="card-luxury p-8 rounded-2xl border border-amber-500/30 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-800 pb-6">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block mb-1">
                    Application Reference
                  </span>
                  <div className="flex items-center space-x-3">
                    <h2 className="font-mono text-2xl font-black text-white">
                      {appData.application.referenceId}
                    </h2>
                    <span
                      className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase border ${
                        appData.application.status === "approved" || appData.application.status === "completed"
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                          : appData.application.status === "under_review"
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                          : "bg-neutral-800 border-neutral-700 text-neutral-300"
                      }`}
                    >
                      {appData.application.status.replace("_", " ")}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono text-xs text-neutral-400 space-y-1">
                  <div>Applicant: <strong className="text-white">{appData.applicant?.fullName || appData.applicant?.email}</strong></div>
                  <div>Submitted: <strong className="text-neutral-300">{new Date(appData.application.createdAt).toLocaleDateString()}</strong></div>
                </div>
              </div>

              {/* Fan Card Credential Box */}
              {appData.fanCard ? (
                <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/40 via-[#181a24] to-[#12141d] border border-amber-400/50 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <span className="font-cinzel text-lg font-bold text-white">Official Issued Fan Card</span>
                    </div>
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
                      Status: {appData.fanCard.status}
                    </span>
                  </div>

                  <FanCardVisual ref={fanCardRef} card={appData.fanCard} />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-sky-200/15 bg-[#0b1828] p-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">Download Your Fan Card</h3>
                      <p className="mt-1 text-[11px] text-neutral-400">Export the designed card in high-quality PNG or PDF format.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadFanCard("png")}
                        disabled={downloadFormat !== null}
                        className="border border-amber-500/50 text-amber-300 hover:bg-amber-500/10 rounded-lg px-3 py-2 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {downloadFormat === "png" ? "PREPARING…" : "PNG"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadFanCard("pdf")}
                        disabled={downloadFormat !== null}
                        className="btn-gold rounded-lg px-3 py-2 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {downloadFormat === "pdf" ? "PREPARING…" : "PDF"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                    <div className="p-3 rounded-xl bg-[#090b10] border border-neutral-800">
                      <span className="text-neutral-500 block text-[10px] uppercase">Official Card ID</span>
                      <span className="text-amber-300 font-black text-sm select-all">{appData.fanCard.fanCardId}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#090b10] border border-neutral-800">
                      <span className="text-neutral-500 block text-[10px] uppercase">Tier</span>
                      <span className="text-white font-bold">{appData.fanCard.tier}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#090b10] border border-neutral-800">
                      <span className="text-neutral-500 block text-[10px] uppercase">Valid Through</span>
                      <span className="text-white font-bold">
                        {appData.fanCard.expiresAt ? new Date(appData.fanCard.expiresAt).toLocaleDateString() : "Lifetime / 1 Year"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <p className="text-xs text-amber-200/90">
                      Your official Fan Card is Active. You are now eligible to book exclusive Meet & Greet experiences.
                    </p>
                    <button
                      onClick={() => setLocation("/meet-and-greet/country")}
                      className="btn-gold py-2.5 px-5 rounded-lg text-xs font-bold flex items-center space-x-1.5 shrink-0"
                    >
                      <span>Book Meet & Greet</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-[#11131c] border border-neutral-800 flex items-start space-x-3 text-xs text-neutral-300">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Official Fan Card ID Not Yet Generated</strong>
                    Your application is in the administrator review queue. Once your payment is verified and vetted, an administrator will generate and assign your unique official Fan Card ID.
                  </div>
                </div>
              )}

              {/* Payment Records Section */}
              <div>
                <h3 className="font-cinzel text-base font-bold text-white mb-3">
                  Payment History & Remittances
                </h3>
                {appData.payments.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
                    <span>No payment remittance recorded yet.</span>
                    <button
                      onClick={() => setLocation(`/payment/${appData.application.referenceId}`)}
                      className="text-amber-400 hover:underline font-semibold"
                    >
                      Proceed to Payment →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {appData.payments.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-xl bg-[#10121a] border border-neutral-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-mono"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white">{p.paymentReference}</span>
                            <span className="text-neutral-500">({p.method})</span>
                          </div>
                          <span className="text-neutral-400 text-[11px]">
                            {p.cryptoAsset ? `${p.cryptoAsset} Transfer` : `${p.bankName || "Wire Transfer"}`}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="text-amber-400 font-bold">
                            {p.currency} {Number(p.amountCharged).toFixed(2)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded uppercase font-bold text-[10px] ${
                              p.status === "confirmed"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : p.status === "submitted"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-neutral-800 text-neutral-400"
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Concierge Messaging Section */}
            <div className="card-luxury p-8 rounded-2xl border border-neutral-800 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <div className="flex items-center space-x-2.5">
                  <MessageSquare className="w-5 h-5 text-amber-400" />
                  <h3 className="font-cinzel text-lg font-bold text-white">
                    Administrator Concierge Desk
                  </h3>
                </div>
                <span className="text-xs text-neutral-400 font-mono">Direct Ticket Correspondence</span>
              </div>

              {/* Message History */}
              <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                {appData.messages.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-6">
                    No messages yet. Send an inquiry below to communicate directly with our concierge officers.
                  </p>
                ) : (
                  appData.messages.map((m) => {
                    const isAdmin = m.sender === "admin";
                    return (
                      <div
                        key={m.id}
                        className={`p-4 rounded-xl text-xs max-w-xl ${
                          isAdmin
                            ? "bg-amber-950/20 border border-amber-500/30 text-amber-100 mr-auto"
                            : "bg-[#141722] border border-neutral-700 text-neutral-200 ml-auto"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5 font-mono text-[10px] text-neutral-400">
                          <span className={isAdmin ? "text-amber-400 font-bold" : "text-neutral-300"}>
                            {m.senderName || (isAdmin ? "Official Concierge" : "Applicant")}
                          </span>
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="leading-relaxed">{m.messageText}</p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input Form */}
              <form onSubmit={handleSendMessage} className="flex gap-3 pt-2">
                <input
                  type="text"
                  placeholder="Type your inquiry or payment question for the administrator..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="flex-1 bg-[#10121a] border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-xs text-white placeholder-neutral-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendMessageMutation.isPending || !messageText.trim()}
                  className="btn-gold px-5 py-3 rounded-xl flex items-center justify-center space-x-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      <VisitorFooter />
    </div>
  );
}
