/**
 * Single source of truth for route paths.
 */
export const ROUTES = {
  home: "/",
  citizenLogin: "/citizen/login",
  citizenRegister: "/citizen/register",
  rescueLogin: "/rescue/login",
  rescueRegister: "/rescue/register",
  citizen: "/citizen",
  citizenSOS: "/citizen/sos",
  citizenMedical: "/citizen/medical",
  citizenShelters: "/citizen/shelters",
  citizenGovernmentUpdates: "/citizen/government-updates",
  citizenSettings: "/citizen/settings",
  rescueOverview: "/rescue/overview",
  rescue: "/rescue",
} as const;
