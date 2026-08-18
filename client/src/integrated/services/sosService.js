// -----------------------------------------------------------------------
// sosService — the ONLY place that talks to localStorage for SOS data.
//
// UI components must never read/write localStorage directly. They call
// these functions instead. When a real backend exists, swap the internals
// of each function to call fetch()/axios against REST endpoints — the
// function signatures below (createSOS, getMySOS, getSOSById, cancelSOS)
// are written to match what real API calls would look like, so no calling
// component should need to change.
// -----------------------------------------------------------------------

import { calculatePriority } from "../utils/priorityCalculator";
import { currentUser, otherMockUser } from "../data/mockUser";

const STORAGE_KEY = "bhairavx_sos_data";

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedIfEmpty();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seedIfEmpty();
    return parsed;
  } catch (e) {
    console.error("sosService: failed to read localStorage, reseeding", e);
    return seedIfEmpty();
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("sosService: failed to write localStorage", e);
  }
}

function nextId(list) {
  const nums = list
    .map((s) => parseInt(String(s.id).replace("RESQ-", ""), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1000;
  return `RESQ-${max + 1}`;
}

// Seed a couple of demo records (for two different users) so "My SOS"
// ownership filtering is visibly testable without creating one manually.
function seedIfEmpty() {
  const seed = [
    {
      id: "RESQ-1001",
      createdBy: currentUser.id,
      emergencyType: "Flood",
      description: "Water entering ground floor, family stuck upstairs.",
      priority: "HIGH",
      priorityScore: 58,
      peopleAffected: 4,
      children: 1,
      elderly: 1,
      injured: 0,
      trapped: 2,
      requirements: ["Rescue / Evacuation", "Drinking Water"],
      additionalRequirement: "",
      location: { latitude: 22.8046, longitude: 86.2029, address: "Mango, Jamshedpur (Demo Data)" },
      image: null,
      status: "TEAM ASSIGNED",
      assignedTeam: {
        name: "RESQ UNIT 07",
        status: "EN ROUTE",
        eta: "8 minutes",
        latitude: 22.7968,
        longitude: 86.1978,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      acknowledgedAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
      assignedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      enRouteAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      arrivedAt: null,
      rescuedAt: null,
      closedAt: null,
      cancelledAt: null,
    },
    {
      id: "RESQ-1002",
      createdBy: otherMockUser.id,
      emergencyType: "Building Collapse",
      description: "Partial wall collapse after tremors, demo record for another citizen.",
      priority: "CRITICAL",
      priorityScore: 82,
      peopleAffected: 6,
      children: 0,
      elderly: 2,
      injured: 3,
      trapped: 1,
      requirements: ["Rescue / Evacuation", "Medical Assistance"],
      additionalRequirement: "",
      location: { latitude: 22.8, longitude: 86.19, address: "Sakchi, Jamshedpur (Demo Data)" },
      image: null,
      status: "PENDING",
      assignedTeam: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      acknowledgedAt: null,
      assignedAt: null,
      enRouteAt: null,
      arrivedAt: null,
      rescuedAt: null,
      closedAt: null,
      cancelledAt: null,
    },
  ];
  writeAll(seed);
  return seed;
}

// Simulates network latency so loading states are visible/testable even
// though this is all local. Safe to shrink/remove once a real API exists.
function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const sosService = {
  // Create a new SOS. Returns the created record.
  async createSOS(formData) {
    await delay();
    const list = readAll();
    const { priorityScore, priority } = calculatePriority(formData);

    const record = {
      id: nextId(list),
      createdBy: currentUser.id,
      emergencyType: formData.emergencyType,
      description: formData.description,
      priority,
      priorityScore,
      peopleAffected: Number(formData.peopleAffected) || 0,
      children: Number(formData.children) || 0,
      elderly: Number(formData.elderly) || 0,
      injured: Number(formData.injured) || 0,
      trapped: Number(formData.trapped) || 0,
      requirements: formData.requirements || [],
      additionalRequirement: formData.additionalRequirement || "",
      location: formData.location,
      image: formData.image || null,
      status: "PENDING",
      assignedTeam: null,
      createdAt: new Date().toISOString(),
      acknowledgedAt: null,
      assignedAt: null,
      enRouteAt: null,
      arrivedAt: null,
      rescuedAt: null,
      closedAt: null,
      cancelledAt: null,
    };

    writeAll([record, ...list]);
    return record;
  },

  // Only SOS records created by the current mock user.
  // IMPORTANT: this is a frontend-only simulation of ownership.
  // A real backend MUST enforce ownership server-side — this check
  // is not a security boundary.
  async getMySOS() {
    await delay();
    return readAll()
      .filter((s) => s.createdBy === currentUser.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getSOSById(id) {
    await delay();
    const found = readAll().find((s) => s.id === id);
    return found || null;
  },

  // All SOS records regardless of owner — used by the operations
  // Dashboard (Active Incidents count, SOS Users Online, Active Rescue
  // section). This is a distinct, deliberately unscoped read from
  // getMySOS(): the Dashboard is an operations view, not a citizen view.
  // A real backend should gate this behind an officer/admin role check.
  async getAllSOS() {
    await delay();
    return readAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async cancelSOS(id) {
    await delay();
    const list = readAll();
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("SOS not found");
    if (list[idx].status !== "PENDING") {
      throw new Error("Only a PENDING SOS can be cancelled");
    }
    list[idx] = { ...list[idx], status: "CANCELLED", cancelledAt: new Date().toISOString() };
    writeAll(list);
    return list[idx];
  },
};

export default sosService;
