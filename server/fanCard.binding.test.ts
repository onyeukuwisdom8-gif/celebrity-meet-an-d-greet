import { describe, expect, it } from "vitest";
import type { FanCard } from "../drizzle/schema";
import { toPublicFanCard } from "./routers";

describe("Fan Card verification binding", () => {
  it("returns the stored card fields needed to render the same card as Admin", () => {
    const storedCard: FanCard = {
      id: 42,
      fanCardId: "CM-FC-EXACT-001",
      fanCardUrl: "https://example.test/verify?token=opaque-token",
      verificationToken: "opaque-token",
      qrCodeDataUrl: "https://cdn.example.test/qr.png",
      artworkUrl: "https://cdn.example.test/applicant-portrait.png",
      artworkPositionX: 34,
      artworkPositionY: 68,
      applicantId: 7,
      holderName: "Alex Morgan",
      email: "alex@example.com",
      tier: "VIP",
      status: "active",
      countryCode: "GB",
      issuedAt: new Date("2026-01-01T00:00:00.000Z"),
      expiresAt: new Date("2027-01-01T00:00:00.000Z"),
      notes: "Admin-selected card",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    };

    expect(toPublicFanCard(storedCard)).toMatchObject({
      fanCardId: storedCard.fanCardId,
      holderName: storedCard.holderName,
      tier: storedCard.tier,
      status: storedCard.status,
      countryCode: storedCard.countryCode,
      issuedAt: storedCard.issuedAt,
      expiresAt: storedCard.expiresAt,
      artworkUrl: storedCard.artworkUrl,
      artworkPositionX: storedCard.artworkPositionX,
      artworkPositionY: storedCard.artworkPositionY,
      qrCodeDataUrl: storedCard.qrCodeDataUrl,
    });
    expect(toPublicFanCard(storedCard)).not.toHaveProperty("email");
    expect(toPublicFanCard(storedCard)).not.toHaveProperty("verificationToken");
  });
});
