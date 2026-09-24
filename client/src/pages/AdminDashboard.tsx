import React from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "../lib/trpc";
import {
  ShieldCheck,
  Users,
  CreditCard,
  Clock,
  ChevronRight,
  FileText,
  Settings,
  Sparkles,
  ArrowUpRight,
  Loader2,
  RefreshCw,
  ExternalLink
  ,MessageCircle
} from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();

  const summaryQuery = trpc.admin.getSummary.useQuery(undefined, {
    refetchInterval: 8000,
  });

  const applicationsQuery = trpc.admin.getApplications.useQuery(undefined, {
    refetchInterval: 8000,
  });

  const summary = summaryQuery.data;
  const applications = applicationsQuery.data || [];

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f1f3f7] flex flex-col font-sans">
      {/* Admin Top Navigation */}
      <header className="border-b border-neutral-800 bg-[#0d0f17] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <span className="font-cinzel text-base font-extrabold text-white tracking-wider">
                CELEBRITY MEET
              </span>
              <span className="text-[10px] font-mono text-amber-400/90 ml-2 uppercase px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                Administration Portal
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <Link
              href="/cme-operations-console-7f4d9a2c/settings"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-900 hover:border-amber-400/60 text-neutral-300 hover:text-white transition-all"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Payment Configuration</span>
            </Link>
            <Link
              href="/"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-neutral-800 hover:border-neutral-600 text-neutral-400 hover:text-white transition-all"
            >
              <span>View Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-white">
              Operations & Vetting Desk
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Real-time audit counters, Fan Card credential generation, and applicant records.
            </p>
          </div>

          <button
            onClick={() => {
              summaryQuery.refetch();
              applicationsQuery.refetch();
            }}
            className="self-start sm:self-auto flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-neutral-700 bg-[#12141c] hover:bg-neutral-800 text-xs font-mono text-neutral-300 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${summaryQuery.isFetching ? "animate-spin" : ""}`} />
            <span>Refresh Records</span>
          </button>
        </div>

        {/* Real Database Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[#0f1118] border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                Recent Applications
              </span>
              <FileText className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black font-cinzel text-white">
              {summary ? summary.totalApplications : <Loader2 className="w-5 h-5 animate-spin" />}
            </div>
            <span className="text-[10px] font-mono text-neutral-500 mt-1 block">
              Calculated from database records
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0f1118] border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                Pending Review
              </span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black font-cinzel text-amber-400">
              {summary ? summary.pendingApplications : <Loader2 className="w-5 h-5 animate-spin" />}
            </div>
            <span className="text-[10px] font-mono text-amber-500/80 mt-1 block">
              Requires review / approval
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0f1118] border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                Active Fan Cards
              </span>
              <CreditCard className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black font-cinzel text-emerald-400">
              {summary ? summary.activeFanCards : <Loader2 className="w-5 h-5 animate-spin" />}
            </div>
            <span className="text-[10px] font-mono text-emerald-500/80 mt-1 block">
              Official issued credentials
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#0f1118] border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                Submitted Payments
              </span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black font-cinzel text-blue-400">
              {summary ? summary.submittedPayments : <Loader2 className="w-5 h-5 animate-spin" />}
            </div>
            <span className="text-[10px] font-mono text-blue-400/80 mt-1 block">
              Awaiting admin confirmation
            </span>
          </div>
        </div>

        {/* Applications List Table with Chevron Navigation */}
        <div className="rounded-2xl bg-[#0f1118] border border-neutral-800 overflow-hidden shadow-xl">
          <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h2 className="font-cinzel text-lg font-bold text-white">
                All Applications & Registrations
              </h2>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                {applications.length} Records
              </span>
              {summary && summary.unreadVisitorMessages > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/40">
                  <MessageCircle className="w-3 h-3" />
                  {summary.unreadVisitorMessages} New Message{summary.unreadVisitorMessages === 1 ? "" : "s"}
                </span>
              )}
            </div>
            <span className="text-xs text-neutral-400 font-mono hidden sm:inline">
              Click &gt; to open dedicated Applicant Details page
            </span>
          </div>

          {applicationsQuery.isLoading ? (
            <div className="p-16 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
            </div>
          ) : applications.length === 0 ? (
            <div className="p-16 text-center text-xs text-neutral-400">
              No applications recorded in the database yet. Applications submitted through the visitor flow will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#141622] text-neutral-400 uppercase text-[10px] border-b border-neutral-800">
                  <tr>
                    <th className="py-3.5 px-4">Ref ID</th>
                    <th className="py-3.5 px-4">Applicant & Email</th>
                    <th className="py-3.5 px-4">Type / Tier</th>
                    <th className="py-3.5 px-4">Country & Currency</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Fan Card ID</th>
                    <th className="py-3.5 px-4">Messages</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/70 text-neutral-300">
                  {applications.map((app) => (
                    <tr
                      key={app.id}
                      onClick={() => setLocation(`/cme-operations-console-7f4d9a2c/application/${app.id}`)}
                      className="hover:bg-[#161925] transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-4 font-bold text-white whitespace-nowrap">
                        {app.referenceId}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-white">
                          {app.applicant?.fullName || "Applicant"}
                        </div>
                        <div className="text-neutral-500 text-[11px]">
                          {app.applicant?.email}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-amber-400">
                          {app.fanCardTier || "STANDARD"}
                        </span>
                        <div className="text-neutral-400 text-[10px]">
                          {app.type === "FAN_CARD_APPLICATION" ? "Fan Card" : "Meet & Greet"}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div>{app.countryCode}</div>
                        <div className="text-amber-400/90 text-[11px]">
                          ${Number(app.baseAmountUsd).toFixed(0)} ({app.currencyCode})
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {app.payment ? (
                          <div>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                              app.payment.status === "confirmed" ? "bg-emerald-500/20 text-emerald-300" :
                              app.payment.status === "submitted" ? "bg-amber-500/20 text-amber-300" :
                              "bg-neutral-800 text-neutral-400"
                            }`}>
                              {app.payment.status}
                            </span>
                            <div className="text-neutral-500 text-[10px] mt-0.5">
                              {app.payment.method}
                            </div>
                          </div>
                        ) : (
                          <span className="text-neutral-600">Unpaid</span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-mono whitespace-nowrap">
                        {app.fanCardId ? (
                          <span className="text-emerald-400 font-bold">{app.fanCardId}</span>
                        ) : (
                          <span className="text-neutral-500 italic">None Issued</span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {app.unreadMessageCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/40">
                            <MessageCircle className="w-3 h-3" />
                            {app.unreadMessageCount} New
                          </span>
                        ) : (
                          <span className="text-neutral-600">Read</span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          app.status === "approved" || app.status === "completed"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                            : app.status === "under_review"
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                            : "bg-neutral-800 border-neutral-700 text-neutral-400"
                        }`}>
                          {app.status.replace("_", " ")}
                        </span>
                      </td>
                      {/* Responsive chevron as required */}
                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          className="w-8 h-8 rounded-full bg-neutral-800/80 group-hover:bg-amber-400 group-hover:text-black flex items-center justify-center transition-all ml-auto text-neutral-400"
                          title="Open Applicant Details"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
