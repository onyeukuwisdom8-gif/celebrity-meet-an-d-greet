import fs from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

type SeedCelebrity = {
  id: string;
  name: string;
  category: string;
  primaryCountryCode: string;
  bio: string;
  badge: string;
  popularityScore: number;
  availableWorldwide: number;
  isActive: number;
};

async function seedCelebrities() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const seedPath = path.resolve(process.cwd(), "server/data/celebrity_seed.json");
  const payload = JSON.parse(await fs.readFile(seedPath, "utf8")) as { records: SeedCelebrity[] };
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const batchSize = 250;
  const columns = [
    "id", "name", "category", "primaryCountryCode", "bio", "badge",
    "popularityScore", "availableWorldwide", "isActive",
  ];
  const placeholders = `(${columns.map(() => "?").join(",")})`;

  try {
    for (let start = 0; start < payload.records.length; start += batchSize) {
      const batch = payload.records.slice(start, start + batchSize);
      const values = batch.flatMap((record) => [
        record.id,
        record.name,
        record.category,
        record.primaryCountryCode,
        record.bio,
        record.badge,
        record.popularityScore,
        record.availableWorldwide,
        record.isActive,
      ]);
      const sql = `INSERT INTO celebrities (${columns.map((column) => `\`${column}\``).join(",")}) VALUES ${batch.map(() => placeholders).join(",")} ON DUPLICATE KEY UPDATE ${columns.slice(1).map((column) => `\`${column}\` = VALUES(\`${column}\`)`).join(",")}`;
      await connection.execute(sql, values);
      console.log(`Seeded ${Math.min(start + batchSize, payload.records.length)} / ${payload.records.length}`);
    }
  } finally {
    await connection.end();
  }

  console.log(`Celebrity catalog ready: ${payload.records.length} records.`);
}

seedCelebrities().catch((error) => {
  console.error("Celebrity catalog seeding failed:", error);
  process.exitCode = 1;
});
