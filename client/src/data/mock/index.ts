import { env } from "../../utils/env";

export * from "./disasterData";
export * from "./shelters";
export * from "./affectedAreas";

/**
 * Stores/pages can branch on this single flag instead of each
 * hardcoding "use mock vs. use API" logic separately. Controlled by
 * VITE_USE_MOCK_DATA; set to "false" once real endpoints exist.
 */
export const USE_MOCK_DATA = env.useMockData;
