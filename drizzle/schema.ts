import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Users table with role separation (user / admin)
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Curated talent catalog. Visitor-facing celebrity search reads from this table,
 * so country suggestions and global search share one authoritative data source.
 */
export const celebrities = mysqlTable("celebrities", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }).notNull(),
  primaryCountryCode: varchar("primaryCountryCode", { length: 8 }).notNull(),
  bio: text("bio").notNull(),
  badge: varchar("badge", { length: 128 }).notNull(),
  popularityScore: int("popularityScore").default(0).notNull(),
  availableWorldwide: int("availableWorldwide").default(1).notNull(),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Celebrity = typeof celebrities.$inferSelect;
export type InsertCelebrity = typeof celebrities.$inferInsert;

/**
 * Applicants table storing identifying email, personal details, selected country
 */
export const applicants = mysqlTable("applicants", {
  id: int("id").autoincrement().primaryKey(),
  applicantUid: varchar("applicantUid", { length: 64 }).notNull().unique(),
  fullName: varchar("fullName", { length: 255 }),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 64 }),
  countryCode: varchar("countryCode", { length: 8 }).default("US").notNull(),
  countryName: varchar("countryName", { length: 128 }).default("United States").notNull(),
  currencyCode: varchar("currencyCode", { length: 8 }).default("USD").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Applicant = typeof applicants.$inferSelect;
export type InsertApplicant = typeof applicants.$inferInsert;

/**
 * Fan Cards table - only administrators generate official Fan Card IDs.
 * Statuses: 'pending' | 'active' | 'expired' | 'revoked'
 */
export const fanCards = mysqlTable("fan_cards", {
  id: int("id").autoincrement().primaryKey(),
  fanCardId: varchar("fanCardId", { length: 64 }).notNull().unique(),
  /** Admin-only absolute URL for the card's secure verification route. */
  fanCardUrl: varchar("fanCardUrl", { length: 512 }),
  /** Admin-only opaque token encoded by the QR code; never returned to visitors. */
  verificationToken: varchar("verificationToken", { length: 96 }).unique(),
  /** Stored QR image generated from fanCardUrl. */
  qrCodeDataUrl: text("qrCodeDataUrl"),
  /** Assigned artwork shown on the visitor's actual Fan Card. */
  artworkUrl: varchar("artworkUrl", { length: 512 }),
  /** Crop focal point for the artwork panel, expressed as percentages. */
  artworkPositionX: int("artworkPositionX").default(50).notNull(),
  artworkPositionY: int("artworkPositionY").default(50).notNull(),
  applicantId: int("applicantId").notNull(),
  holderName: varchar("holderName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  tier: mysqlEnum("tier", ["PREMIUM", "STANDARD", "VIP", "ELITE", "ROYAL"]).notNull(),
  status: mysqlEnum("status", ["pending", "active", "expired", "revoked"]).default("pending").notNull(),
  countryCode: varchar("countryCode", { length: 8 }).notNull(),
  issuedAt: timestamp("issuedAt"),
  expiresAt: timestamp("expiresAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FanCard = typeof fanCards.$inferSelect;
export type InsertFanCard = typeof fanCards.$inferInsert;

/**
 * Applications table linking applicant, chosen tier/meet & greet, celebrity, country, statuses
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  referenceId: varchar("referenceId", { length: 64 }).notNull().unique(),
  applicantId: int("applicantId").notNull(),
  type: mysqlEnum("type", ["FAN_CARD_APPLICATION", "MEET_AND_GREET"]).notNull(),
  status: mysqlEnum("status", ["pending", "under_review", "approved", "rejected", "completed"]).default("pending").notNull(),
  
  // Selection details
  fanCardTier: mysqlEnum("fanCardTier", ["PREMIUM", "STANDARD", "VIP", "ELITE", "ROYAL"]),
  fanCardId: varchar("fanCardId", { length: 64 }),
  celebrityId: varchar("celebrityId", { length: 64 }),
  celebrityName: varchar("celebrityName", { length: 255 }),
  celebrityCategory: varchar("celebrityCategory", { length: 128 }),
  meetAndGreetPackage: varchar("meetAndGreetPackage", { length: 128 }),
  
  // Pricing & Currency
  countryCode: varchar("countryCode", { length: 8 }).notNull(),
  currencyCode: varchar("currencyCode", { length: 8 }).notNull(),
  baseAmountUsd: decimal("baseAmountUsd", { precision: 10, scale: 2 }).notNull(),
  convertedAmount: decimal("convertedAmount", { precision: 12, scale: 2 }).notNull(),
  
  // Notes
  applicantNotes: text("applicantNotes"),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * Payments table for Bank Transfer, Cryptocurrency and Card (Flutterwave)
 * Statuses: 'pending' | 'submitted' | 'confirmed' | 'failed' | 'rejected'
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  paymentReference: varchar("paymentReference", { length: 64 }).notNull().unique(),
  applicationId: int("applicationId").notNull(),
  applicantId: int("applicantId").notNull(),
  purpose: mysqlEnum("purpose", ["FAN_CARD", "MEET_AND_GREET"]).notNull(),
  method: mysqlEnum("method", ["BANK_TRANSFER", "CRYPTOCURRENCY", "CARD"]).notNull(),
  
  status: mysqlEnum("status", ["pending", "submitted", "confirmed", "failed", "rejected"]).default("pending").notNull(),
  
  baseAmountUsd: decimal("baseAmountUsd", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 16 }).notNull(),
  amountCharged: decimal("amountCharged", { precision: 14, scale: 4 }).notNull(),
  
  // Payment specifics
  cryptoAsset: varchar("cryptoAsset", { length: 16 }), // BTC, ETH, SOL, POL
  cryptoNetwork: varchar("cryptoNetwork", { length: 64 }),
  cryptoWalletAddress: varchar("cryptoWalletAddress", { length: 255 }),
  txHash: varchar("txHash", { length: 255 }),
  
  bankName: varchar("bankName", { length: 128 }),
  accountHolder: varchar("accountHolder", { length: 128 }),
  accountNumber: varchar("accountNumber", { length: 128 }),
  routingSwift: varchar("routingSwift", { length: 128 }),
  payerReference: varchar("payerReference", { length: 128 }),
  
  submittedAt: timestamp("submittedAt"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Messages table for applicant <-> administrator communications
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  applicantId: int("applicantId").notNull(),
  sender: mysqlEnum("sender", ["applicant", "admin"]).notNull(),
  senderName: varchar("senderName", { length: 128 }),
  messageText: text("messageText").notNull(),
  isRead: int("isRead").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * System Settings / Admin Payment Configurations
 */
export const platformSettings = mysqlTable("platform_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 64 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlatformSetting = typeof platformSettings.$inferSelect;
export type InsertPlatformSetting = typeof platformSettings.$inferInsert;
