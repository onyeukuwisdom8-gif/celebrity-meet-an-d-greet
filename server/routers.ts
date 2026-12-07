import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import QRCode from "qrcode";
import {
  getOrCreateApplicant,
  getApplicantById,
  getApplicantByEmail,
  getFanCardByCardId,
  getFanCardByVerificationToken,
  getFanCardsByEmail,
  getFanCardsByApplicantId,
  createFanCardRecord,
  updateFanCardRecord,
  createApplicationRecord,
  getApplicationByReference,
  getApplicationById,
  getApplicationsForApplicant,
  listAllApplications,
  updateApplicationRecord,
  createPaymentRecord,
  getPaymentByReference,
  getPaymentsForApplication,
  updatePaymentRecord,
  getMessagesForApplication,
  addMessageRecord,
  markMessagesRead,
  getUnreadApplicantMessageCounts,
  getSetting,
  setSetting,
  getAllSettings,
  getDb,
  listCelebrities,
  getCelebrityById
} from "./db";
import { COUNTRIES, EXCHANGE_RATES, CELEBRITY_CATEGORIES, convertUsd } from "../shared/catalogData";
import { desc, eq } from "drizzle-orm";
import { applicants, fanCards, applications, payments } from "../drizzle/schema";
import { storagePut } from "./storage";

// Card payments (Flutterwave) — same Flutterwave account as Bright Path Giving.
// The PUBLIC key is public by design (it ships in the checkout page) and is
// the default until the admin saves a different one in Settings. The SECRET
// key is never stored here — it lives only as the FLUTTERWAVE_SECRET_KEY
// environment variable on the server (Railway), and card payments stay hidden
// until it is set.
const FLUTTERWAVE_PUBLIC_KEY = "FLWPUBK-8aa6e232f2967b694c094d47d33457e9-X";
const FLUTTERWAVE_SETTING_KEY = "flutterwave_public_key";

export function toPublicFanCard(card: StoredFanCard) {
  return {
    fanCardId: card.fanCardId,
    holderName: card.holderName,
    tier: card.tier,
    status: card.status,
    countryCode: card.countryCode,
    issuedAt: card.issuedAt,
    expiresAt: card.expiresAt,
    artworkUrl: card.artworkUrl,
    artworkPositionX: card.artworkPositionX,
    artworkPositionY: card.artworkPositionY,
    qrCodeDataUrl: card.qrCodeDataUrl,
  };
}

type StoredFanCard = NonNullable<Awaited<ReturnType<typeof getFanCardByCardId>>>;

function verifyFanCardRecord(card: StoredFanCard) {
  const publicCard = toPublicFanCard(card);

  if (card.status === "expired" || (card.expiresAt && new Date(card.expiresAt).getTime() <= Date.now())) {
    return {
      valid: false,
      canProceed: false,
      status: "expired" as const,
      card: publicCard,
      message: "This Fan Card has expired. Please contact administration to renew your membership.",
    };
  }

  if (card.status === "revoked") {
    return {
      valid: false,
      canProceed: false,
      status: "revoked" as const,
      card: publicCard,
      message: "This Fan Card has been revoked by administration. Access to Meet & Greet is restricted.",
    };
  }

  if (card.status === "pending") {
    return {
      valid: false,
      canProceed: false,
      status: "pending" as const,
      card: publicCard,
      message: "Your Fan Card application is currently pending administrative review. Meet & Greet experiences remain locked until approved.",
    };
  }

  if (card.status === "active") {
    return {
      valid: true,
      canProceed: true,
      status: "active" as const,
      card: publicCard,
      message: `Official Fan Card verified (${card.tier} Tier). Meet & Greet access unlocked.`,
    };
  }

  return {
    valid: false,
    canProceed: false,
    status: card.status,
    card: publicCard,
    message: `Fan Card status: ${card.status}. Meet & Greet access is locked.`,
  };
}

const DEFAULT_FAN_CARD_ARTWORK_URL = "/manus-storage/CZ5zQBo1SjPs_d875564a.jpg";

function getFanCardVerificationUrl(req: { protocol?: string; headers: Record<string, string | string[] | undefined> }, token: string) {
  const forwardedProto = req.headers["x-forwarded-proto"];
  const protocol = (typeof forwardedProto === "string" ? forwardedProto.split(",")[0] : req.protocol) || "https";
  const host = typeof req.headers.host === "string" ? req.headers.host : "celebmeet-keuuvbjt.manus.space";
  return `${protocol}://${host}/verify-card?token=${encodeURIComponent(token)}`;
}

async function createFanCardQrMetadata(req: { protocol?: string; headers: Record<string, string | string[] | undefined> }, existingToken?: string | null) {
  const verificationToken = existingToken || nanoid(48);
  const fanCardUrl = getFanCardVerificationUrl(req, verificationToken);
  const qrCodeDataUrl = await QRCode.toDataURL(fanCardUrl, {
    errorCorrectionLevel: "H",
    width: 640,
    margin: 2,
  });
  return { verificationToken, fanCardUrl, qrCodeDataUrl };
}

import {
  getAdminPasswordHash,
  getAdminTokenFromHeaders,
  hashAdminPassword,
  isAdminPasswordSet,
  issueAdminToken,
  setAdminPasswordHash,
  verifyAdminPassword,
  verifyAdminToken,
} from "./adminAuth";
import { ADMIN_PASSWORD_MIN_LENGTH } from "../shared/const";

// The Admin Panel is unlinked and private-by-URL, and is protected by a
// password the owner creates. A signed session token (issued by
// adminAuth.login after the password is verified) must be sent as the
// X-CM-Admin-Token header. Without a valid token every admin procedure
// rejects with UNAUTHORIZED.
const adminProcedure = publicProcedure.use(async (opts) => {
  const token = getAdminTokenFromHeaders(opts.ctx.req.headers);
  if (!token || !(await verifyAdminToken(token))) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Admin sign-in required." });
  }
  return opts.next();
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Catalog router
  catalog: router({
    getCountries: publicProcedure.query(() => COUNTRIES),
    getCategories: publicProcedure.query(() => CELEBRITY_CATEGORIES),
    getCelebrities: publicProcedure
      .input(z.object({
        countryCode: z.string().optional(),
        category: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().int().min(1).max(1000).optional(),
      }).optional())
      .query(({ input }) => listCelebrities({
        countryCode: input?.countryCode,
        category: input?.category,
        search: input?.search,
        limit: input?.limit,
      })),
    convertCurrency: publicProcedure
      .input(z.object({
        amountUsd: z.number(),
        currencyCode: z.string()
      }))
      .query(({ input }) => {
        return convertUsd(input.amountUsd, input.currencyCode);
      }),
    getExchangeRates: publicProcedure.query(() => EXCHANGE_RATES),
  }),

  // Visitor Fan Card & Eligibility
  fanCard: router({
    // Step 5: Verify existing fan card
    verify: publicProcedure
      .input(z.object({
        fanCardId: z.string().min(1, "Fan Card ID is required"),
        email: z.string().email("Invalid email address"),
      }))
      .mutation(async ({ input }) => {
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card) {
          return {
            valid: false,
            canProceed: false,
            status: "not_found",
            message: "Official Fan Card not found in the central registry. Please verify the ID or request a new Fan Card."
          };
        }

        if (card.email.toLowerCase() !== input.email.trim().toLowerCase()) {
          return {
            valid: false,
            canProceed: false,
            status: "email_mismatch",
            message: "The entered email address does not match the official holder email for this Fan Card."
          };
        }

        if (card.status === "expired") {
          return {
            valid: false,
            canProceed: false,
            status: "expired",
            card: toPublicFanCard(card),
            message: "This Fan Card has expired. Please contact administration to renew your membership."
          };
        }

        if (card.status === "revoked") {
          return {
            valid: false,
            canProceed: false,
            status: "revoked",
            card: toPublicFanCard(card),
            message: "This Fan Card has been revoked by administration. Access to Meet & Greet is restricted."
          };
        }

        if (card.status === "pending") {
          return {
            valid: false,
            canProceed: false,
            status: "pending",
            card: toPublicFanCard(card),
            message: "Your Fan Card application is currently pending administrative review. Meet & Greet experiences remain locked until approved."
          };
        }

        if (card.expiresAt && new Date(card.expiresAt).getTime() <= Date.now()) {
          return {
            valid: false,
            canProceed: false,
            status: "expired",
            card: toPublicFanCard(card),
            message: "This Fan Card has expired. Please contact administration to renew your membership before booking a Meet & Greet."
          };
        }

        if (card.status === "active") {
          // Valid & Active -> unlock Meet & Greet
          return {
            valid: true,
            canProceed: true,
            status: "active",
            card: toPublicFanCard(card),
            message: `Official Fan Card verified (${card.tier} Tier). Meet & Greet access unlocked.`
          };
        }

        return {
          valid: false,
          canProceed: false,
          status: card.status,
          card: toPublicFanCard(card),
          message: `Fan Card status: ${card.status}. Meet & Greet access is locked.`
        };
      }),

    // Get applicant fan cards
    getByEmail: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .query(async ({ input }) => {
        const cards = await getFanCardsByEmail(input.email);
        return cards.map(toPublicFanCard);
      }),

    // QR scans arrive here and are resolved to the same existing verification
    // response used by manual Fan Card ID verification. The opaque token is
    // never returned to the visitor.
    verifyByToken: publicProcedure
      .input(z.object({ token: z.string().min(20) }))
      .mutation(async ({ input }) => {
        const card = await getFanCardByVerificationToken(input.token);
        if (!card) {
          return {
            valid: false,
            canProceed: false,
            status: "not_found" as const,
            message: "This Fan Card QR code is not recognized by the central registry.",
          };
        }

        const result = await verifyFanCardRecord(card);
        return result;
      }),
  }),

  // Applicant & Application router
  application: router({
    // Step 3: Register / identify email
    identifyEmail: publicProcedure
      .input(z.object({
        email: z.string().email(),
        fullName: z.string().optional(),
        countryCode: z.string().optional(),
        countryName: z.string().optional(),
        currencyCode: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const applicant = await getOrCreateApplicant({
          email: input.email,
          fullName: input.fullName,
          countryCode: input.countryCode,
          countryName: input.countryName,
          currencyCode: input.currencyCode,
        });

        // Check if applicant already has active Fan Cards
        const existingCards = await getFanCardsByApplicantId(applicant.id);
        const activeCard = existingCards.find(c => c.status === "active");

        return {
          applicant,
          hasActiveCard: Boolean(activeCard),
          activeCard: activeCard || null,
        };
      }),

    // Submit New Fan Card Application (New Fan Card Path)
    submitFanCardApplication: publicProcedure
      .input(z.object({
        email: z.string().email(),
        fullName: z.string().min(2, "Full name is required"),
        phone: z.string().optional(),
        countryCode: z.string(),
        countryName: z.string(),
        currencyCode: z.string(),
        tier: z.enum(["PREMIUM", "STANDARD", "VIP", "ELITE", "ROYAL"]),
        applicantNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const applicant = await getOrCreateApplicant({
          email: input.email,
          fullName: input.fullName,
          phone: input.phone,
          countryCode: input.countryCode,
          countryName: input.countryName,
          currencyCode: input.currencyCode,
        });

        const tierPricing: Record<"PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL", number> = {
          PREMIUM: 200,
          STANDARD: 500,
          VIP: 700,
          ELITE: 1023,
          ROYAL: 1200,
        };
        const baseAmountUsd = tierPricing[input.tier];
        const conversion = convertUsd(baseAmountUsd, input.currencyCode);

        const referenceId = "CM-FC-" + Math.floor(100000 + Math.random() * 900000);

        const application = await createApplicationRecord({
          referenceId,
          applicantId: applicant.id,
          type: "FAN_CARD_APPLICATION",
          status: "pending",
          fanCardTier: input.tier,
          countryCode: input.countryCode,
          currencyCode: input.currencyCode,
          baseAmountUsd: baseAmountUsd.toFixed(2),
          convertedAmount: conversion.amount.toFixed(2),
          applicantNotes: input.applicantNotes || null,
        });

        return {
          application,
          applicant,
          baseAmountUsd,
          convertedAmount: conversion.amount,
          formattedConverted: conversion.formatted,
        };
      }),

    // Submit Meet & Greet Application (Existing Active Card Path)
    submitMeetAndGreetApplication: publicProcedure
      .input(z.object({
        email: z.string().email(),
        fanCardId: z.string().min(1),
        celebrityId: z.string(),
        celebrityName: z.string(),
        celebrityCategory: z.string(),
        packageTier: z.enum(["PREMIUM", "STANDARD", "VIP"]),
        countryCode: z.string(),
        countryName: z.string(),
        currencyCode: z.string(),
        applicantNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Strict verification: visitor MUST have an active/approved Fan Card
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card || card.status !== "active" || card.email.toLowerCase() !== input.email.trim().toLowerCase()) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "A verified Active/Approved Fan Card is strictly required to book a Meet & Greet experience."
          });
        }

        const applicant = await getApplicantById(card.applicantId);
        if (!applicant) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Applicant profile not found" });
        }

        const celebrity = await getCelebrityById(input.celebrityId);
        if (!celebrity) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Selected celebrity is no longer available." });
        }
        if (celebrity.primaryCountryCode !== input.countryCode.toUpperCase() && !celebrity.availableWorldwide) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Selected celebrity is not available in the chosen event country." });
        }

        const tierPricing: Record<"PREMIUM" | "STANDARD" | "VIP", number> = {
          PREMIUM: 200,
          STANDARD: 500,
          VIP: 700,
        };
        const baseAmountUsd = tierPricing[input.packageTier];
        const conversion = convertUsd(baseAmountUsd, input.currencyCode);

        const referenceId = "CM-MG-" + Math.floor(100000 + Math.random() * 900000);

        const application = await createApplicationRecord({
          referenceId,
          applicantId: applicant.id,
          type: "MEET_AND_GREET",
          status: "pending",
          fanCardTier: input.packageTier,
          fanCardId: card.fanCardId,
          celebrityId: input.celebrityId,
          celebrityName: celebrity.name,
          celebrityCategory: celebrity.category,
          meetAndGreetPackage: `${input.packageTier} Meet & Greet with ${celebrity.name}`,
          countryCode: input.countryCode,
          currencyCode: input.currencyCode,
          baseAmountUsd: baseAmountUsd.toFixed(2),
          convertedAmount: conversion.amount.toFixed(2),
          applicantNotes: input.applicantNotes || null,
        });

        return {
          application,
          applicant,
          baseAmountUsd,
          convertedAmount: conversion.amount,
          formattedConverted: conversion.formatted,
        };
      }),

    // Get Application Details by Reference ID
    getByReference: publicProcedure
      .input(z.object({ referenceId: z.string() }))
      .query(async ({ input }) => {
        const application = await getApplicationByReference(input.referenceId);
        if (!application) return null;

        const applicant = await getApplicantById(application.applicantId);
        const paymentsList = await getPaymentsForApplication(application.id);
        await markMessagesRead(application.id, "admin");
        const messagesList = await getMessagesForApplication(application.id);
        let fanCard = null;
        if (application.fanCardId) {
          fanCard = await getFanCardByCardId(application.fanCardId);
        }

        return {
          application,
          applicant,
          payments: paymentsList,
          messages: messagesList,
          fanCard: fanCard ? toPublicFanCard(fanCard) : null,
        };
      }),

    // Send message on application
    sendMessage: publicProcedure
      .input(z.object({
        referenceId: z.string(),
        messageText: z.string().min(1, "Message text cannot be empty"),
        senderName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const application = await getApplicationByReference(input.referenceId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        await addMessageRecord({
          applicationId: application.id,
          applicantId: application.applicantId,
          sender: "applicant",
          senderName: input.senderName || "Applicant",
          messageText: input.messageText,
          isRead: 0,
        });

        return { success: true };
      }),

    markMessagesRead: publicProcedure
      .input(z.object({ referenceId: z.string() }))
      .mutation(async ({ input }) => {
        const application = await getApplicationByReference(input.referenceId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        await markMessagesRead(application.id, "admin");
        return { success: true } as const;
      }),
  }),

  // Payment router
  payment: router({
    // Get Payment Configuration (Bank Transfer info, Crypto addresses, Card)
    getConfig: publicProcedure.query(async () => {
      const bankConfigStr = await getSetting("bank_transfer_config", "{}");
      const cryptoConfigStr = await getSetting("crypto_wallets_config", "[]");
      const flutterwavePublicKey = await getSetting(FLUTTERWAVE_SETTING_KEY, FLUTTERWAVE_PUBLIC_KEY);
      return {
        bankDetails: JSON.parse(bankConfigStr || "{}"),
        cryptoWallets: JSON.parse(cryptoConfigStr || "[]") as Array<{
          asset: string;
          name: string;
          network: string;
          walletAddress: string;
        }>,
        flutterwavePublicKey,
        // Card payments only appear when the server can verify them: the
        // public key for checkout AND the secret key (Railway env var) for
        // verification. Until the secret key is set, the card tab stays hidden.
        cardEnabled: Boolean(flutterwavePublicKey) && Boolean(process.env.FLUTTERWAVE_SECRET_KEY),
      };
    }),

    // Submit payment confirmation by visitor
    submitPayment: publicProcedure
      .input(z.object({
        referenceId: z.string(),
        method: z.enum(["BANK_TRANSFER", "CRYPTOCURRENCY"]),
        cryptoAsset: z.string().optional(),
        cryptoNetwork: z.string().optional(),
        cryptoWalletAddress: z.string().optional(),
        txHash: z.string().optional(),
        bankName: z.string().optional(),
        payerReference: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const application = await getApplicationByReference(input.referenceId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        const paymentReference = "PAY-" + Math.floor(100000 + Math.random() * 900000);
        const purpose = application.type === "FAN_CARD_APPLICATION" ? "FAN_CARD" : "MEET_AND_GREET";

        // Payment instructions must exist in administrator configuration. The server never accepts
        // unconfigured bank coordinates or fabricated cryptocurrency wallets.
        if (input.method === "BANK_TRANSFER") {
          const bankConfig = JSON.parse(await getSetting("bank_transfer_config", "{}"));
          if (!bankConfig.accountHolder || !bankConfig.bank || !bankConfig.accountNumber || !bankConfig.routingSwift) {
            throw new TRPCError({
              code: "PRECONDITION_FAILED",
              message: "Bank transfer is not configured by administration. Please contact the concierge team."
            });
          }
        }

        if (input.method === "CRYPTOCURRENCY") {
          const wallets = JSON.parse(await getSetting("crypto_wallets_config", "[]")) as Array<{
            asset?: string; network?: string; walletAddress?: string;
          }>;
          const configuredWallet = wallets.find(wallet => wallet.asset === input.cryptoAsset && Boolean(wallet.walletAddress));
          if (!configuredWallet || configuredWallet.walletAddress !== input.cryptoWalletAddress || configuredWallet.network !== input.cryptoNetwork) {
            throw new TRPCError({
              code: "PRECONDITION_FAILED",
              message: "The selected cryptocurrency payment route is not configured by administration."
            });
          }
        }

        const payment = await createPaymentRecord({
          paymentReference,
          applicationId: application.id,
          applicantId: application.applicantId,
          purpose,
          method: input.method,
          status: "submitted", // Visitor submitted; pending admin confirmation
          baseAmountUsd: application.baseAmountUsd,
          currency: application.currencyCode,
          amountCharged: application.convertedAmount,
          cryptoAsset: input.cryptoAsset || null,
          cryptoNetwork: input.cryptoNetwork || null,
          cryptoWalletAddress: input.cryptoWalletAddress || null,
          txHash: input.txHash || null,
          bankName: input.bankName || null,
          payerReference: input.payerReference || null,
          submittedAt: new Date(),
        });

        // Update application status to under_review
        await updateApplicationRecord(application.id, {
          status: "under_review"
        });

        return payment;
      }),

    // Verify a Flutterwave card payment. The visitor pays by card in
    // Flutterwave's checkout; the browser reports the transaction, but the
    // site NEVER trusts the browser's word — the server verifies the
    // transaction directly with Flutterwave using the secret key, checks the
    // amount, currency and reference, and only then records the payment as
    // confirmed (funds received — no manual check needed for card).
    verifyCardPayment: publicProcedure
      .input(z.object({
        referenceId: z.string(),
        transactionId: z.string().min(1),
        txRef: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        // The secret key lives only on the server (Railway env var) — never
        // in the site code and never in chat. Without it, card payments
        // cannot be verified, so the card tab stays hidden (see getConfig).
        const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
        if (!secretKey) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Card payment verification is not configured yet. Please contact the concierge team.",
          });
        }

        const application = await getApplicationByReference(input.referenceId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        // The transaction must belong to this application: the tx_ref the
        // site creates always starts with CMG-<referenceId>-.
        const expectedTxRefPrefix = `CMG-${application.referenceId}-`;
        if (!input.txRef.startsWith(expectedTxRefPrefix)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This payment does not belong to this application." });
        }

        // Idempotency: a verified card payment is never recorded twice.
        const existing = await getPaymentsForApplication(application.id);
        const alreadyVerified = existing.find(
          (p) => p.method === "CARD" && p.status === "confirmed" && p.txHash === input.transactionId
        );
        if (alreadyVerified) return alreadyVerified;

        // Verify directly with Flutterwave.
        let verification: any;
        try {
          const resp = await fetch(
            `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(input.transactionId)}/verify`,
            { headers: { Authorization: `Bearer ${secretKey}` } }
          );
          verification = await resp.json();
        } catch {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not reach the payment provider. Please try again." });
        }

        const data = verification?.data;
        if (!data || data.status !== "successful") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "The card payment was not successful." });
        }
        if (data.tx_ref !== input.txRef) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Payment reference does not match." });
        }
        if (data.currency !== "USD") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Card payment must be in USD." });
        }
        if (Number(data.amount) < Number(application.baseAmountUsd) - 0.01) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "The amount paid is less than the amount due." });
        }

        const paymentReference = "PAY-" + Math.floor(100000 + Math.random() * 900000);
        const purpose = application.type === "FAN_CARD_APPLICATION" ? "FAN_CARD" : "MEET_AND_GREET";

        const payment = await createPaymentRecord({
          paymentReference,
          applicationId: application.id,
          applicantId: application.applicantId,
          purpose,
          method: "CARD",
          status: "confirmed", // Funds verified with Flutterwave — no manual check needed
          baseAmountUsd: application.baseAmountUsd,
          currency: "USD", // Card is charged in USD
          amountCharged: String(data.amount),
          cryptoAsset: null,
          cryptoNetwork: null,
          cryptoWalletAddress: null,
          txHash: String(data.id),
          bankName: null,
          payerReference: input.txRef,
          submittedAt: new Date(),
          verifiedAt: new Date(),
        });

        // Update application status to under_review (admin still approves the application itself)
        await updateApplicationRecord(application.id, {
          status: "under_review"
        });

        return payment;
      }),
  }),

  // ----------------- ADMIN AUTH (password) -----------------
  // Public on purpose: these are the sign-in flow itself. The password is
  // created once (only while none is set), then verified on login. The plain
  // password is never stored — only its scrypt hash in platform_settings.
  adminAuth: router({
    // Whether the owner has created an admin password yet.
    getStatus: publicProcedure.query(async () => {
      return { passwordSet: await isAdminPasswordSet() };
    }),

    // Create the admin password. Allowed ONLY while none is set yet, so the
    // first person to open the Admin Panel URL sets it — the owner must do
    // this immediately after the password gate goes live.
    setPassword: publicProcedure
      .input(z.object({
        password: z.string().min(ADMIN_PASSWORD_MIN_LENGTH, `Password must be at least ${ADMIN_PASSWORD_MIN_LENGTH} characters`),
        confirmPassword: z.string().min(1, "Please repeat the password"),
      }))
      .mutation(async ({ input }) => {
        if (input.password !== input.confirmPassword) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Passwords do not match." });
        }
        if (await isAdminPasswordSet()) {
          throw new TRPCError({ code: "FORBIDDEN", message: "An admin password is already set. Sign in to change it." });
        }
        await setAdminPasswordHash(hashAdminPassword(input.password));
        return { success: true } as const;
      }),

    // Verify the password and issue a 7-day session token.
    login: publicProcedure
      .input(z.object({ password: z.string().min(1, "Password is required") }))
      .mutation(async ({ input }) => {
        const hash = await getAdminPasswordHash();
        if (!hash) {
          throw new TRPCError({ code: "NOT_FOUND", message: "No admin password has been set yet. Create one first." });
        }
        if (!verifyAdminPassword(input.password, hash)) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Wrong password. Please try again." });
        }
        return { token: await issueAdminToken() };
      }),

    // Check whether a stored session token is still valid.
    verify: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .query(async ({ input }) => {
        return { valid: await verifyAdminToken(input.token) };
      }),

    // Change the password. Needs a valid session token AND the current
    // password, so a stolen session alone cannot lock the owner out.
    changePassword: publicProcedure
      .input(z.object({
        token: z.string().min(1),
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(ADMIN_PASSWORD_MIN_LENGTH, `New password must be at least ${ADMIN_PASSWORD_MIN_LENGTH} characters`),
        confirmPassword: z.string().min(1, "Please repeat the new password"),
      }))
      .mutation(async ({ input }) => {
        if (!(await verifyAdminToken(input.token))) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Admin sign-in required." });
        }
        const hash = await getAdminPasswordHash();
        if (!hash || !verifyAdminPassword(input.currentPassword, hash)) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Current password is wrong." });
        }
        if (input.newPassword !== input.confirmPassword) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "New passwords do not match." });
        }
        await setAdminPasswordHash(hashAdminPassword(input.newPassword));
        return { success: true } as const;
      }),
  }),

  // ----------------- ADMINISTRATOR ROUTER -----------------
  admin: router({
    // Admin Dashboard Summary with strictly calculated database records
    getSummary: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database offline");

      const allApps = await db.select().from(applications).orderBy(desc(applications.createdAt));
      const allCards = await db.select().from(fanCards).orderBy(desc(fanCards.createdAt));
      const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt));
      const allApplicants = await db.select().from(applicants).orderBy(desc(applicants.createdAt));
      const unreadMessageCounts = await getUnreadApplicantMessageCounts();

      const pendingApps = allApps.filter(a => a.status === "pending" || a.status === "under_review").length;
      const approvedApps = allApps.filter(a => a.status === "approved" || a.status === "completed").length;
      const activeCardsCount = allCards.filter(c => c.status === "active").length;
      const pendingCardsCount = allCards.filter(c => c.status === "pending").length;
      const submittedPaymentsCount = allPayments.filter(p => p.status === "submitted").length;

      return {
        totalApplications: allApps.length,
        pendingApplications: pendingApps,
        approvedApplications: approvedApps,
        totalFanCards: allCards.length,
        activeFanCards: activeCardsCount,
        pendingFanCards: pendingCardsCount,
        totalPayments: allPayments.length,
        submittedPayments: submittedPaymentsCount,
        totalApplicants: allApplicants.length,
        unreadVisitorMessages: Object.values(unreadMessageCounts).reduce((total, count) => total + count, 0),
        recentApplications: allApps.slice(0, 10),
      };
    }),

    // List all applications with applicant & payment info
    getApplications: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      const apps = await db.select().from(applications).orderBy(desc(applications.createdAt));
      const unreadMessageCounts = await getUnreadApplicantMessageCounts();
      
      const enriched = await Promise.all(apps.map(async app => {
        const applicant = await getApplicantById(app.applicantId);
        const paymentsList = await getPaymentsForApplication(app.id);
        const latestPayment = paymentsList[0] || null;
        let fanCard = null;
        if (app.fanCardId) {
          fanCard = await getFanCardByCardId(app.fanCardId);
        } else if (applicant) {
          const cards = await getFanCardsByApplicantId(applicant.id);
          fanCard = cards[0] || null;
        }

        return {
          ...app,
          applicant,
          payment: latestPayment,
          fanCard,
          unreadMessageCount: unreadMessageCounts[app.id] || 0,
        };
      }));

      return enriched;
    }),

    // Get Single Applicant Details by Application ID or Applicant ID
    getApplicationDetail: adminProcedure
      .input(z.object({ applicationId: z.number() }))
      .query(async ({ input }) => {
        const application = await getApplicationById(input.applicationId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        const applicant = await getApplicantById(application.applicantId);
        const paymentsList = await getPaymentsForApplication(application.id);
        await markMessagesRead(application.id, "applicant");
        const messagesList = await getMessagesForApplication(application.id);
        
        // Find existing Fan Card linked to this application or applicant
        let fanCard = null;
        if (application.fanCardId) {
          fanCard = await getFanCardByCardId(application.fanCardId);
        } else if (applicant) {
          const cards = await getFanCardsByApplicantId(applicant.id);
          fanCard = cards[0] || null;
        }

        return {
          application,
          applicant,
          payments: paymentsList,
          messages: messagesList,
          fanCard,
        };
      }),

    markMessagesRead: adminProcedure
      .input(z.object({ applicationId: z.number() }))
      .mutation(async ({ input }) => {
        const application = await getApplicationById(input.applicationId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        await markMessagesRead(application.id, "applicant");
        return { success: true } as const;
      }),

    // Admin Action: Generate Official Fan Card ID (Strictly Admin-Only)
    generateFanCardId: adminProcedure
      .input(z.object({
        applicationId: z.number(),
        tier: z.enum(["PREMIUM", "STANDARD", "VIP", "ELITE", "ROYAL"]),
        validityYears: z.number().default(1),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const application = await getApplicationById(input.applicationId);
        if (!application) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        const applicant = await getApplicantById(application.applicantId);
        if (!applicant) throw new TRPCError({ code: "NOT_FOUND", message: "Applicant profile not found" });

        // Generate and check a unique official Fan Card ID. Only this admin procedure can issue one.
        let officialCardId = "";
        for (let attempts = 0; attempts < 5; attempts++) {
          const timestamp = Date.now().toString(36).toUpperCase();
          const randomNum = Math.floor(100 + Math.random() * 900);
          const candidate = `CM-FC-${timestamp}-${randomNum}-${input.tier}`;
          if (!(await getFanCardByCardId(candidate))) {
            officialCardId = candidate;
            break;
          }
        }
        if (!officialCardId) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to allocate a unique official Fan Card ID. Please retry." });
        }

        const issuedAt = new Date();
        const expiresAt = new Date();
        expiresAt.setFullYear(expiresAt.getFullYear() + input.validityYears);
        const qrMetadata = await createFanCardQrMetadata(ctx.req);

        // Create official fan card record
        const card = await createFanCardRecord({
          fanCardId: officialCardId,
          fanCardUrl: qrMetadata.fanCardUrl,
          verificationToken: qrMetadata.verificationToken,
          qrCodeDataUrl: qrMetadata.qrCodeDataUrl,
          artworkUrl: DEFAULT_FAN_CARD_ARTWORK_URL,
          applicantId: applicant.id,
          holderName: applicant.fullName || "Official Member",
          email: applicant.email,
          tier: input.tier,
          status: "active", // Admin generated -> Active
          countryCode: applicant.countryCode,
          issuedAt,
          expiresAt,
          notes: input.adminNotes || "Official Fan Card issued by Administrator.",
        });

        // Update application record
        await updateApplicationRecord(application.id, {
          fanCardId: officialCardId,
          status: "approved",
          adminNotes: `Official Fan Card ${officialCardId} generated and activated.`,
        });

        // Add automated notification message to applicant
        await addMessageRecord({
          applicationId: application.id,
          applicantId: applicant.id,
          sender: "admin",
          senderName: "Celebrity Meet Registry",
          messageText: `Congratulations! Your official Fan Card has been approved and issued: ID ${officialCardId} (${input.tier} Tier). You may now access exclusive Meet & Greet experiences.`,
          isRead: 0,
        });

        return card;
      }),

    // Admin Action: Edit Fan Card (Status, Expiry, Notes, Revoke, Renew)
    updateFanCard: adminProcedure
      .input(z.object({
        fanCardId: z.string(),
        status: z.enum(["pending", "active", "expired", "revoked"]).optional(),
        expiresAt: z.string().optional(),
        notes: z.string().optional(),
        tier: z.enum(["PREMIUM", "STANDARD", "VIP", "ELITE", "ROYAL"]).optional(),
        artworkUrl: z.string().min(1).optional(),
        artworkPositionX: z.number().int().min(0).max(100).optional(),
        artworkPositionY: z.number().int().min(0).max(100).optional(),
      }))
      .mutation(async ({ input }) => {
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card) throw new TRPCError({ code: "NOT_FOUND", message: "Fan Card not found" });

        const updateData: Partial<typeof card> = {};
        if (input.status) updateData.status = input.status;
        if (input.notes !== undefined) updateData.notes = input.notes;
        if (input.tier) updateData.tier = input.tier;
        if (input.expiresAt) updateData.expiresAt = new Date(input.expiresAt);
        if (input.artworkUrl) updateData.artworkUrl = input.artworkUrl;
        if (input.artworkPositionX !== undefined) updateData.artworkPositionX = input.artworkPositionX;
        if (input.artworkPositionY !== undefined) updateData.artworkPositionY = input.artworkPositionY;

        const updated = await updateFanCardRecord(card.id, updateData);
        return updated;
      }),

    // Admin Action: Generate or regenerate the unique QR for one Fan Card.
    // The stored URL/token are intentionally only returned from admin procedures.
    generateFanCardQr: adminProcedure
      .input(z.object({ fanCardId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card) throw new TRPCError({ code: "NOT_FOUND", message: "Fan Card not found" });

        const qrMetadata = await createFanCardQrMetadata(ctx.req, card.verificationToken);
        return updateFanCardRecord(card.id, {
          fanCardUrl: qrMetadata.fanCardUrl,
          verificationToken: qrMetadata.verificationToken,
          qrCodeDataUrl: qrMetadata.qrCodeDataUrl,
          artworkUrl: card.artworkUrl || DEFAULT_FAN_CARD_ARTWORK_URL,
        });
      }),

    // Admin Action: Upload and assign artwork to one Fan Card.
    uploadFanCardArtwork: adminProcedure
      .input(z.object({
        fanCardId: z.string(),
        fileName: z.string().min(1).max(160),
        mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
        dataBase64: z.string().min(1).max(7_500_000),
      }))
      .mutation(async ({ input }) => {
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card) throw new TRPCError({ code: "NOT_FOUND", message: "Fan Card not found" });

        const fileBuffer = Buffer.from(input.dataBase64, "base64");
        if (fileBuffer.byteLength > 5 * 1024 * 1024) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Artwork must be 5 MB or smaller." });
        }

        const extensionByMime: Record<typeof input.mimeType, string> = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        };
        const storageKey = `fan-cards/${card.fanCardId}/${nanoid(16)}.${extensionByMime[input.mimeType]}`;
        const uploaded = await storagePut(storageKey, fileBuffer, input.mimeType);
        return updateFanCardRecord(card.id, { artworkUrl: uploaded.url });
      }),

    // Admin Action: Upload a QR image for one Fan Card.
    uploadFanCardQrCode: adminProcedure
      .input(z.object({
        fanCardId: z.string(),
        fileName: z.string().min(1).max(160),
        mimeType: z.enum(["image/png", "image/jpeg", "image/webp"]),
        dataBase64: z.string().min(1).max(7_500_000),
      }))
      .mutation(async ({ input }) => {
        const card = await getFanCardByCardId(input.fanCardId);
        if (!card) throw new TRPCError({ code: "NOT_FOUND", message: "Fan Card not found" });

        const fileBuffer = Buffer.from(input.dataBase64, "base64");
        if (fileBuffer.byteLength > 5 * 1024 * 1024) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "QR Code image must be 5 MB or smaller." });
        }

        const extensionByMime: Record<typeof input.mimeType, string> = {
          "image/png": "png",
          "image/jpeg": "jpg",
          "image/webp": "webp",
        };
        const storageKey = `fan-cards/${card.fanCardId}/qr-${nanoid(16)}.${extensionByMime[input.mimeType]}`;
        const uploaded = await storagePut(storageKey, fileBuffer, input.mimeType);
        return updateFanCardRecord(card.id, { qrCodeDataUrl: uploaded.url });
      }),

    // Admin Action: Update Payment Status (Confirmed, Rejected, Failed, etc.)
    updatePaymentStatus: adminProcedure
      .input(z.object({
        paymentId: z.number(),
        status: z.enum(["pending", "submitted", "confirmed", "failed", "rejected"]),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const updated = await updatePaymentRecord(input.paymentId, {
          status: input.status,
          verifiedAt: input.status === "confirmed" ? new Date() : null,
        });

        // If payment confirmed, optionally advance application
        if (input.status === "confirmed") {
          const app = await getApplicationById(updated.applicationId);
          if (app && app.status === "pending") {
            await updateApplicationRecord(app.id, { status: "under_review" });
          }
        }

        return updated;
      }),

    // Admin Action: Send message / reply to applicant
    replyMessage: adminProcedure
      .input(z.object({
        applicationId: z.number(),
        messageText: z.string().min(1),
        adminName: z.string().default("Head of Concierge"),
      }))
      .mutation(async ({ input }) => {
        const app = await getApplicationById(input.applicationId);
        if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        await addMessageRecord({
          applicationId: app.id,
          applicantId: app.applicantId,
          sender: "admin",
          senderName: input.adminName,
          messageText: input.messageText,
          isRead: 0,
        });

        return { success: true };
      }),

    // Admin Settings Management (Bank details, Crypto wallets, Flutterwave card)
    getSettings: adminProcedure.query(async () => {
      const bankConfigStr = await getSetting("bank_transfer_config", "{}");
      const cryptoConfigStr = await getSetting("crypto_wallets_config", "[]");
      const flutterwavePublicKey = await getSetting(FLUTTERWAVE_SETTING_KEY, FLUTTERWAVE_PUBLIC_KEY);
      return {
        bankDetails: JSON.parse(bankConfigStr || "{}"),
        cryptoWallets: JSON.parse(cryptoConfigStr || "[]"),
        flutterwavePublicKey,
        // Card payments are live only when the server secret key is set too.
        cardReady: Boolean(flutterwavePublicKey) && Boolean(process.env.FLUTTERWAVE_SECRET_KEY),
      };
    }),

    updateSettings: adminProcedure
      .input(z.object({
        bankDetails: z.object({
          accountHolder: z.string(),
          bank: z.string(),
          accountNumber: z.string(),
          routingSwift: z.string(),
          instructions: z.string(),
        }).optional(),
        cryptoWallets: z.array(z.object({
          asset: z.string(),
          name: z.string(),
          network: z.string(),
          walletAddress: z.string(),
        })).optional(),
        // Empty string clears the key and hides card payments.
        flutterwavePublicKey: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        if (input.bankDetails) {
          await setSetting("bank_transfer_config", JSON.stringify(input.bankDetails), "Official Bank Wire details");
        }
        if (input.cryptoWallets) {
          await setSetting("crypto_wallets_config", JSON.stringify(input.cryptoWallets), "Administrator Crypto Addresses");
        }
        if (input.flutterwavePublicKey !== undefined) {
          await setSetting(FLUTTERWAVE_SETTING_KEY, input.flutterwavePublicKey, "Flutterwave public key for card payments");
        }
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
