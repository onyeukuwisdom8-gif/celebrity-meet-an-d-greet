import React from "react";
import { Compass, Sparkles } from "lucide-react";

type FanCardVisualData = {
  fanCardId: string;
  holderName: string;
  tier: string;
  status: string;
  issuedAt?: Date | string | null;
  expiresAt?: Date | string | null;
  artworkUrl?: string | null;
  artworkPositionX?: number | null;
  artworkPositionY?: number | null;
  qrCodeDataUrl?: string | null;
};

type FanCardVisualProps = {
  card: FanCardVisualData;
};

function formatMonthYear(value?: Date | string | null) {
  if (!value) return "LIFETIME";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "LIFETIME";
  return date.toLocaleDateString(undefined, { month: "short", year: "numeric" }).toUpperCase();
}

const FanCardVisual = React.forwardRef<HTMLDivElement, FanCardVisualProps>(function FanCardVisual({ card }, ref) {
  const tierLabel = `${card.tier} MEMBERSHIP CARD`;
  const statusLabel = card.status === "active" ? "VALID FOR SINGLE USE ONLY" : `STATUS: ${card.status.toUpperCase()}`;
  const artworkPosition = `${card.artworkPositionX ?? 50}% ${card.artworkPositionY ?? 50}%`;

  return (
    <div ref={ref} className="relative aspect-[1.78] w-full overflow-hidden rounded-[22px] border border-slate-300/70 bg-[#062442] text-white shadow-[0_18px_55px_rgba(0,0,0,0.45)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_4%,rgba(255,221,115,0.55),transparent_17%),radial-gradient(circle_at_82%_100%,rgba(65,183,219,0.5),transparent_24%),linear-gradient(120deg,#0b3a62_0%,#062442_48%,#092e4f_100%)]" />
      <div className="absolute inset-[7px] rounded-[17px] border border-amber-300/75" />
      <div className="absolute inset-[12px] rounded-[14px] border border-sky-200/25" />
      <div className="absolute left-3 top-3 h-8 w-8 rounded-tl-2xl border-l-2 border-t-2 border-amber-200/80" />
      <div className="absolute right-3 top-3 h-8 w-8 rounded-tr-2xl border-r-2 border-t-2 border-amber-200/80" />
      <div className="absolute bottom-3 left-3 h-8 w-8 rounded-bl-2xl border-b-2 border-l-2 border-amber-200/80" />
      <div className="absolute bottom-3 right-3 h-8 w-8 rounded-br-2xl border-b-2 border-r-2 border-amber-200/80" />

      <div className="relative z-10 flex h-full gap-3 p-5 sm:gap-5 sm:p-7">
        <div className="relative h-full w-[28%] shrink-0 overflow-hidden rounded-[16px] border-2 border-amber-300/80 bg-slate-800/70 shadow-[0_0_0_4px_rgba(7,37,66,0.75)]">
          {card.artworkUrl ? (
            <img
              src={card.artworkUrl}
              alt={`Artwork for ${card.holderName}'s Fan Card`}
              className="h-full w-full object-cover"
              style={{ objectPosition: artworkPosition }}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-950 text-amber-200">
              <Sparkles className="h-8 w-8" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#03182b]/50 via-transparent to-white/10" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div className="min-w-0 pr-9">
            <div className="truncate font-cinzel text-[clamp(0.7rem,2vw,1.25rem)] font-black tracking-[0.12em] text-amber-200">
              CELEBRITY MEET
            </div>
            <div className="truncate text-[clamp(0.48rem,1.3vw,0.8rem)] font-bold tracking-[0.12em] text-slate-100">
              {tierLabel}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[clamp(0.45rem,1.1vw,0.68rem)] font-semibold uppercase tracking-[0.18em] text-sky-100/80">
              Official Member
            </div>
            <div className="truncate text-[clamp(0.82rem,2.5vw,1.55rem)] font-black uppercase tracking-[0.08em] text-white">
              {card.holderName}
            </div>
            <div className="truncate text-[clamp(0.42rem,1.15vw,0.72rem)] font-semibold tracking-[0.05em] text-slate-200">
              {card.fanCardId}
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 border-t border-sky-100/25 pt-2">
            <div>
              <div className="text-[clamp(0.42rem,1.1vw,0.66rem)] font-semibold uppercase tracking-[0.13em] text-slate-200/80">
                Valid Through
              </div>
              <div className="text-[clamp(0.62rem,1.7vw,0.95rem)] font-bold tracking-[0.08em] text-white">
                {formatMonthYear(card.expiresAt)}
              </div>
              <div className="mt-1 text-[clamp(0.38rem,0.9vw,0.55rem)] font-semibold uppercase tracking-[0.14em] text-sky-100/70">
                {statusLabel}
              </div>
            </div>
            <div className="shrink-0 rounded-md bg-white p-1.5 shadow-lg">
              {card.qrCodeDataUrl ? (
                <img src={card.qrCodeDataUrl} alt="Fan Card verification QR code" className="h-[clamp(2.6rem,8vw,5.5rem)] w-[clamp(2.6rem,8vw,5.5rem)]" />
              ) : (
                <div className="flex h-[clamp(2.6rem,8vw,5.5rem)] w-[clamp(2.6rem,8vw,5.5rem)] items-center justify-center text-center text-[8px] font-bold text-slate-700">
                  QR PENDING
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="absolute right-[6%] top-[14%] text-amber-200/85 drop-shadow-lg">
          <Compass className="h-[clamp(1.6rem,4vw,3rem)] w-[clamp(1.6rem,4vw,3rem)]" strokeWidth={1.25} />
        </div>
      </div>
    </div>
  );
});

export default FanCardVisual;
