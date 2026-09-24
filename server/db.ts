import { eq, desc, and, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users, celebrities, applicants, fanCards, applications, payments, messages, platformSettings,
  InsertUser, InsertCelebrity, InsertApplicant, InsertFanCard, InsertApplication, InsertPayment, InsertMessage
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach(field => {
    if (user[field] !== undefined) {
      const val = user[field] ?? null;
      values[field] = val;
      updateSet[field] = val;
    }
  });

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = 'admin';
    updateSet.role = 'admin';
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// Celebrities
export async function listCelebrities(filters?: {
  countryCode?: string;
  category?: string;
  search?: string;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(celebrities.isActive, 1)];
  const countryCode = filters?.countryCode?.toUpperCase();
  if (countryCode) {
    // A country page shows local talent first plus active talent whose itinerary
    // is available worldwide. This guarantees a useful 15+ country-based slate
    // while keeping the full database searchable independently.
    conditions.push(or(
      eq(celebrities.primaryCountryCode, countryCode),
      eq(celebrities.availableWorldwide, 1),
    )!);
  }
  if (filters?.category && filters.category !== "ALL") {
    conditions.push(eq(celebrities.category, filters.category));
  }

  const rows = await db.select().from(celebrities).where(and(...conditions)).orderBy(desc(celebrities.popularityScore), celebrities.name);

  const orderedRows = countryCode
    ? [...rows].sort((a, b) => Number(b.primaryCountryCode === countryCode) - Number(a.primaryCountryCode === countryCode) || b.popularityScore - a.popularityScore || a.name.localeCompare(b.name))
    : rows;

  const uniqueRows = orderedRows.filter((row, index, allRows) => {
    const identity = `${row.category}:${row.name.trim().toLowerCase()}`;
    return allRows.findIndex(candidate => `${candidate.category}:${candidate.name.trim().toLowerCase()}` === identity) === index;
  });

  const searchedRows = !filters?.search?.trim() ? uniqueRows : uniqueRows.filter(row => {
    const search = filters.search!.trim().toLowerCase();
    return row.name.toLowerCase().includes(search) ||
      row.category.toLowerCase().includes(search) ||
      row.bio.toLowerCase().includes(search) ||
      row.badge.toLowerCase().includes(search);
  });

  return searchedRows.slice(0, Math.min(filters?.limit || 1000, 1000));
}

export async function getCelebrityById(id: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(celebrities).where(and(eq(celebrities.id, id), eq(celebrities.isActive, 1))).limit(1);
  return rows[0] || null;
}

export async function upsertCelebrity(data: InsertCelebrity) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.insert(celebrities).values(data).onDuplicateKeyUpdate({
    set: {
      name: data.name,
      category: data.category,
      primaryCountryCode: data.primaryCountryCode,
      bio: data.bio,
      badge: data.badge,
      availableWorldwide: data.availableWorldwide,
      isActive: data.isActive,
    },
  });
}

// ----------------- CELEBRITY MEET HELPERS -----------------

export async function getOrCreateApplicant(data: { email: string; fullName?: string; phone?: string; countryCode?: string; countryName?: string; currencyCode?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");

  const existing = await db.select().from(applicants).where(eq(applicants.email, data.email.trim().toLowerCase())).limit(1);
  if (existing.length > 0) {
    const app = existing[0];
    if (data.fullName || data.countryCode) {
      await db.update(applicants)
        .set({
          fullName: data.fullName ?? app.fullName,
          phone: data.phone ?? app.phone,
          countryCode: data.countryCode ?? app.countryCode,
          countryName: data.countryName ?? app.countryName,
          currencyCode: data.currencyCode ?? app.currencyCode,
        })
        .where(eq(applicants.id, app.id));
    }
    const updated = await db.select().from(applicants).where(eq(applicants.id, app.id)).limit(1);
    return updated[0];
  }

  const applicantUid = "APP-" + Math.random().toString(36).substring(2, 9).toUpperCase();
  await db.insert(applicants).values({
    applicantUid,
    email: data.email.trim().toLowerCase(),
    fullName: data.fullName || null,
    phone: data.phone || null,
    countryCode: data.countryCode || "US",
    countryName: data.countryName || "United States",
    currencyCode: data.currencyCode || "USD",
  });

  const created = await db.select().from(applicants).where(eq(applicants.applicantUid, applicantUid)).limit(1);
  return created[0];
}

export async function getApplicantById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(applicants).where(eq(applicants.id, id)).limit(1);
  return res[0] || null;
}

export async function getApplicantByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(applicants).where(eq(applicants.email, email.trim().toLowerCase())).limit(1);
  return res[0] || null;
}

// Fan Cards
export async function getFanCardByCardId(cardId: string) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(fanCards).where(eq(fanCards.fanCardId, cardId.trim().toUpperCase())).limit(1);
  return res[0] || null;
}

export async function getFanCardByVerificationToken(token: string) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(fanCards).where(eq(fanCards.verificationToken, token.trim())).limit(1);
  return res[0] || null;
}

export async function getFanCardsByEmail(email: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fanCards).where(eq(fanCards.email, email.trim().toLowerCase())).orderBy(desc(fanCards.createdAt));
}

export async function getFanCardsByApplicantId(applicantId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fanCards).where(eq(fanCards.applicantId, applicantId)).orderBy(desc(fanCards.createdAt));
}

export async function createFanCardRecord(data: InsertFanCard) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.insert(fanCards).values(data);
  const res = await db.select().from(fanCards).where(eq(fanCards.fanCardId, data.fanCardId)).limit(1);
  return res[0];
}

export async function updateFanCardRecord(id: number, data: Partial<InsertFanCard>) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.update(fanCards).set(data).where(eq(fanCards.id, id));
  const res = await db.select().from(fanCards).where(eq(fanCards.id, id)).limit(1);
  return res[0];
}

// Applications
export async function createApplicationRecord(data: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.insert(applications).values(data);
  const res = await db.select().from(applications).where(eq(applications.referenceId, data.referenceId)).limit(1);
  return res[0];
}

export async function getApplicationByReference(refId: string) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(applications).where(eq(applications.referenceId, refId.trim().toUpperCase())).limit(1);
  return res[0] || null;
}

export async function getApplicationById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
  return res[0] || null;
}

export async function getApplicationsForApplicant(applicantId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).where(eq(applications.applicantId, applicantId)).orderBy(desc(applications.createdAt));
}

export async function listAllApplications() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).orderBy(desc(applications.createdAt));
}

export async function updateApplicationRecord(id: number, data: Partial<InsertApplication>) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.update(applications).set(data).where(eq(applications.id, id));
  const res = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
  return res[0];
}

// Payments
export async function createPaymentRecord(data: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.insert(payments).values(data);
  const res = await db.select().from(payments).where(eq(payments.paymentReference, data.paymentReference)).limit(1);
  return res[0];
}

export async function getPaymentByReference(ref: string) {
  const db = await getDb();
  if (!db) return null;
  const res = await db.select().from(payments).where(eq(payments.paymentReference, ref.trim().toUpperCase())).limit(1);
  return res[0] || null;
}

export async function getPaymentsForApplication(appId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).where(eq(payments.applicationId, appId)).orderBy(desc(payments.createdAt));
}

export async function updatePaymentRecord(id: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.update(payments).set(data).where(eq(payments.id, id));
  const res = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  return res[0];
}

// Messages
export async function getMessagesForApplication(appId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(messages).where(eq(messages.applicationId, appId)).orderBy(messages.createdAt);
}

export async function addMessageRecord(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database offline");
  await db.insert(messages).values(data);
}

export async function markMessagesRead(applicationId: number, sender: "applicant" | "admin") {
  const db = await getDb();
  if (!db) return;
  await db.update(messages)
    .set({ isRead: 1 })
    .where(and(
      eq(messages.applicationId, applicationId),
      eq(messages.sender, sender),
      eq(messages.isRead, 0),
    ));
}

export async function getUnreadApplicantMessageCounts() {
  const db = await getDb();
  if (!db) return {} as Record<number, number>;
  const rows = await db.select({
    applicationId: messages.applicationId,
    count: sql<number>`count(*)`,
  }).from(messages).where(and(
    eq(messages.sender, "applicant"),
    eq(messages.isRead, 0),
  )).groupBy(messages.applicationId);

  return Object.fromEntries(rows.map((row) => [row.applicationId, Number(row.count)]));
}

// Settings
export async function getSetting(key: string, defaultValue = ""): Promise<string> {
  const db = await getDb();
  if (!db) return defaultValue;
  const res = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  return res.length > 0 ? res[0].value : defaultValue;
}

export async function setSetting(key: string, value: string, description?: string) {
  const db = await getDb();
  if (!db) return;
  await db.insert(platformSettings).values({ key, value, description: description || null })
    .onDuplicateKeyUpdate({ set: { value, description: description || null } });
}

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(platformSettings);
}
