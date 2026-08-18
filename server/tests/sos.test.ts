import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

/**
 * Integration tests against a real (test) Postgres database via
 * Prisma — same approach as tests/auth.test.ts. Point DATABASE_URL
 * (see server/.env.example) at a disposable test database before
 * running `npm test`; these tests truncate the users and sosRequest
 * tables between cases.
 */
const app = createApp();

const citizenBody = {
  name: "Priya Singh",
  email: "priya@example.com",
  password: "correct-horse",
};

/** Minimal valid CreateSOSInput per utils/validation.ts's createSOSSchema. */
const validSOSBody = {
  level: "LEVEL_2",
  peopleCount: 2,
  medicalRequirement: false,
  evacuationRequired: false,
};

async function registerCitizen(overrides: Partial<typeof citizenBody> = {}) {
  const body = { ...citizenBody, ...overrides };
  const res = await request(app).post("/api/auth/register").send(body);
  return { token: res.body.data.token as string, userId: res.body.data.user.id as string };
}

/**
 * There is no public registration path for RESCUE_TEAM (see
 * server/README.md and scripts/createRescueUser.ts — public register
 * always forces CITIZEN). This mirrors that dev-only provisioning
 * script's direct-DB approach to create the account, then
 * authenticates through the real POST /api/auth/login flow, so every
 * test still exercises actual login rather than a fabricated token.
 */
async function createAndLoginRescueTeam(email: string, password = "rescue-pass-1") {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name: "Rescue Member",
      email,
      passwordHash,
      role: "RESCUE_TEAM",
      teamNumber: email.split("@")[0],
    },
  });
  const res = await request(app).post("/api/auth/login").send({ email, password });
  return { token: res.body.data.token as string, userId: user.id };
}

/** Creates a citizen SOS and returns its id, for tests that need an existing incident. */
async function createSOSAs(citizenToken: string): Promise<string> {
  const res = await request(app)
    .post("/api/sos")
    .set("Authorization", `Bearer ${citizenToken}`)
    .send(validSOSBody);
  return res.body.data.id as string;
}

beforeEach(async () => {
  // Child table first — SOSRequest's FKs use onDelete: SetNull, so
  // this ordering isn't strictly required for referential integrity,
  // but it keeps each test starting from a genuinely empty queue.
  await prisma.sOSRequest.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.sOSRequest.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe("POST /api/sos", () => {
  it("allows an authenticated CITIZEN to create an SOS", async () => {
    const { token } = await registerCitizen();

    const res = await request(app)
      .post("/api/sos")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...validSOSBody, lat: 22.5726, lng: 88.3639 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.level).toBe("LEVEL_2");
    expect(res.body.data.status).toBe("PENDING");
    expect(res.body.data.lat).toBe(22.5726);
    expect(res.body.data.lng).toBe(88.3639);
  });

  it("allows a citizen to create an SOS without location", async () => {
    const { token } = await registerCitizen();

    const res = await request(app)
      .post("/api/sos")
      .set("Authorization", `Bearer ${token}`)
      .send(validSOSBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.lat).toBeUndefined();
    expect(res.body.data.lng).toBeUndefined();
  });

  it("rejects an unauthenticated request", async () => {
    const res = await request(app).post("/api/sos").send(validSOSBody);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("NO_TOKEN");
  });

  it("rejects a RESCUE_TEAM member creating a citizen SOS", async () => {
    const { token } = await createAndLoginRescueTeam("dispatch1@resqnet.dev");

    const res = await request(app)
      .post("/api/sos")
      .set("Authorization", `Bearer ${token}`)
      .send(validSOSBody);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("FORBIDDEN_ROLE");
  });
});

describe("GET /api/sos/mine", () => {
  it("returns the citizen's SOS with live responder status", async () => {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: rescueToken } = await createAndLoginRescueTeam("dispatch-mine@resqnet.dev");
    await request(app)
      .post(`/api/sos/${sosId}/assign`)
      .set("Authorization", `Bearer ${rescueToken}`);

    const res = await request(app)
      .get("/api/sos/mine")
      .set("Authorization", `Bearer ${citizenToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe(sosId);
    expect(res.body.data[0].status).toBe("ASSIGNED");
    expect(res.body.data[0].assignedRescueTeamName).toBe("Rescue Member");
    expect(res.body.data[0].assignedTeamNumber).toBe("dispatch-mine");
    expect(res.body.data[0].assignedAt).toEqual(expect.any(String));

    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "EN_ROUTE" });
    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "ON_SCENE" });
    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "RESOLVED" });

    const resolved = await request(app)
      .get("/api/sos/mine")
      .set("Authorization", `Bearer ${citizenToken}`);

    expect(resolved.status).toBe(200);
    expect(resolved.body.data[0].status).toBe("RESOLVED");
    expect(resolved.body.data[0].resolvedAt).toEqual(expect.any(String));
  });

  it("rejects a rescue team member from reading the citizen endpoint", async () => {
    const { token } = await createAndLoginRescueTeam("dispatch-mine-2@resqnet.dev");
    const res = await request(app).get("/api/sos/mine").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("FORBIDDEN_ROLE");
  });
});

describe("GET /api/sos/active", () => {
  it("allows a RESCUE_TEAM member to retrieve the active queue", async () => {
    const { token: citizenToken } = await registerCitizen();
    await createSOSAs(citizenToken);

    const { token: rescueToken } = await createAndLoginRescueTeam("dispatch2@resqnet.dev");
    const res = await request(app).get("/api/sos/active").set("Authorization", `Bearer ${rescueToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].status).toBe("PENDING");
  });

  it("rejects a CITIZEN retrieving the active queue", async () => {
    const { token } = await registerCitizen();

    const res = await request(app).get("/api/sos/active").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("FORBIDDEN_ROLE");
  });

  it("excludes a RESOLVED SOS from the active queue", async () => {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: rescueToken } = await createAndLoginRescueTeam("dispatch3@resqnet.dev");
    await request(app).post(`/api/sos/${sosId}/assign`).set("Authorization", `Bearer ${rescueToken}`);
    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "EN_ROUTE" });
    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "ON_SCENE" });
    await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "RESOLVED" });

    const res = await request(app).get("/api/sos/active").set("Authorization", `Bearer ${rescueToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });
});

describe("GET /api/sos/:id", () => {
  it("allows a rescue team member to retrieve SOS detail", async () => {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: rescueToken } = await createAndLoginRescueTeam("dispatch4@resqnet.dev");
    const res = await request(app).get(`/api/sos/${sosId}`).set("Authorization", `Bearer ${rescueToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(sosId);
    expect(res.body.data.citizen.name).toBe(citizenBody.name);
  });
});

describe("POST /api/sos/:id/assign", () => {
  it("allows a rescue team member to assign an unassigned SOS to themselves", async () => {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: rescueToken, userId: rescueId } = await createAndLoginRescueTeam("dispatch5@resqnet.dev");
    const res = await request(app).post(`/api/sos/${sosId}/assign`).set("Authorization", `Bearer ${rescueToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ASSIGNED");
    expect(res.body.data.assignedRescueTeamId).toBe(rescueId);
  });

  it("rejects a second rescue team member taking an already-assigned SOS", async () => {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: firstRescueToken } = await createAndLoginRescueTeam("dispatch6a@resqnet.dev");
    await request(app).post(`/api/sos/${sosId}/assign`).set("Authorization", `Bearer ${firstRescueToken}`);

    const { token: secondRescueToken } = await createAndLoginRescueTeam("dispatch6b@resqnet.dev");
    const res = await request(app)
      .post(`/api/sos/${sosId}/assign`)
      .set("Authorization", `Bearer ${secondRescueToken}`);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("SOS_NOT_ASSIGNABLE");
  });
});

describe("PATCH /api/sos/:id/status", () => {
  /** Creates an SOS already assigned to a freshly logged-in rescue team member. */
  async function createAssignedSOS(rescueEmail: string) {
    const { token: citizenToken } = await registerCitizen();
    const sosId = await createSOSAs(citizenToken);

    const { token: rescueToken, userId: rescueId } = await createAndLoginRescueTeam(rescueEmail);
    await request(app).post(`/api/sos/${sosId}/assign`).set("Authorization", `Bearer ${rescueToken}`);

    return { sosId, rescueToken, rescueId };
  }

  it("lets the assigned rescuer walk ASSIGNED -> EN_ROUTE -> ON_SCENE -> RESOLVED", async () => {
    const { sosId, rescueToken } = await createAssignedSOS("dispatch7@resqnet.dev");

    const toEnRoute = await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "EN_ROUTE" });
    expect(toEnRoute.status).toBe(200);
    expect(toEnRoute.body.data.status).toBe("EN_ROUTE");

    const toOnScene = await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "ON_SCENE" });
    expect(toOnScene.status).toBe(200);
    expect(toOnScene.body.data.status).toBe("ON_SCENE");

    const toResolved = await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "RESOLVED" });
    expect(toResolved.status).toBe(200);
    expect(toResolved.body.data.status).toBe("RESOLVED");
    expect(toResolved.body.data.resolvedAt).toEqual(expect.any(String));
  });

  it("rejects an invalid status transition (ASSIGNED -> ON_SCENE, skipping EN_ROUTE)", async () => {
    const { sosId, rescueToken } = await createAssignedSOS("dispatch8@resqnet.dev");

    const res = await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${rescueToken}`)
      .send({ status: "ON_SCENE" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("INVALID_STATUS_TRANSITION");
  });

  it("rejects a rescuer who is not the assignee from updating status", async () => {
    const { sosId } = await createAssignedSOS("dispatch9a@resqnet.dev");
    const { token: otherRescueToken } = await createAndLoginRescueTeam("dispatch9b@resqnet.dev");

    const res = await request(app)
      .patch(`/api/sos/${sosId}/status`)
      .set("Authorization", `Bearer ${otherRescueToken}`)
      .send({ status: "EN_ROUTE" });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("NOT_ASSIGNED_TO_YOU");
  });
});
