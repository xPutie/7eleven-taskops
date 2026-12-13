import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, "../prisma/schema.prisma");
const envPath = path.resolve(__dirname, "../.env");

let dbUrl = process.env.DATABASE_URL || "";

// Read .env locally if DATABASE_URL isn't already in process.env
if (!dbUrl && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const match = envContent.match(/^DATABASE_URL=["']?([^"'\r\n]+)["']?/m);
  if (match) {
    dbUrl = match[1];
  }
}

const targetProvider =
  dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")
    ? "postgresql"
    : "sqlite";

const schema = fs.readFileSync(schemaPath, "utf8");
const updated = schema.replace(
  /provider\s*=\s*"(sqlite|postgresql)"/,
  `provider = "${targetProvider}"`
);

if (updated !== schema) {
  fs.writeFileSync(schemaPath, updated, "utf8");
  console.log(`[prepare-db] Set Prisma datasource provider to "${targetProvider}"`);
} else {
  console.log(`[prepare-db] Prisma datasource provider is "${targetProvider}"`);
}
