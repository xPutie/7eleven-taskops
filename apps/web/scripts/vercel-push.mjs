import { execSync } from "node:child_process";

const dbUrl = process.env.DATABASE_URL || "";
if (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) {
  console.log("[vercel-push] DATABASE_URL detected. Running prisma db push...");
  execSync("npx prisma db push --accept-data-loss", { stdio: "inherit" });
} else {
  console.log(
    "[vercel-push] Skipping prisma db push because PostgreSQL DATABASE_URL is not configured yet."
  );
}
