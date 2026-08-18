import "dotenv/config";

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key];
  if (value === undefined || value === "") {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function readEnv(key: string, fallback: string): string {
  const value = process.env[key];
  return value === undefined || value === "" ? fallback : value;
}

const nodeEnv = readEnv("NODE_ENV", "development");
const isProduction = nodeEnv === "production";

export const env = {
  nodeEnv,
  isProduction,
  port: Number(readEnv("PORT", "5000")),
  databaseUrl: requireEnv(
    "DATABASE_URL",
    isProduction ? undefined : "postgresql://postgres:postgres@localhost:5432/resqnet?schema=public",
  ),
  jwtSecret: requireEnv(
    "JWT_SECRET",
    isProduction ? undefined : "dev-only-insecure-secret-change-me",
  ),
  jwtExpiresIn: readEnv("JWT_EXPIRES_IN", "7d"),
  corsOrigin: readEnv("CORS_ORIGIN", "http://localhost:5173"),
};

export const corsOrigins = env.corsOrigin.split(",").map((origin) => origin.trim());
