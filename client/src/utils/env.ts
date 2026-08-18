/**
 * Single point of access for environment variables. Nothing outside
 * this file should read `import.meta.env` directly — that keeps a
 * missing/misconfigured variable a one-place fix instead of a hunt.
 */
function readEnv(key: string, fallback = ""): string {
  const value = import.meta.env[key];
  if (value === undefined || value === "") {
    return fallback;
  }
  return value as string;
}

export const env = {
  apiBaseUrl: readEnv("VITE_API_BASE_URL", "http://localhost:5000/api"),
  /** Controls data/mock/index.ts's USE_MOCK_DATA flag. Defaults on until the backend exists. */
  useMockData: readEnv("VITE_USE_MOCK_DATA", "true") === "true",
  isDev: import.meta.env.DEV,
};
