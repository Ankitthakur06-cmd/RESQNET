import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

const app = createApp();

const validCitizenBody = {
  name: "Asha Verma",
  email: "asha@example.com",
  password: "correct-horse",
};

const validRescueBody = {
  name: "Rahul Mehta",
  email: "rahul@example.com",
  password: "correct-horse",
  teamNumber: "RESQ-001",
};

beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe("GET /health", () => {
  it("reports the backend is running", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });
});

describe("POST /api/auth/register", () => {
  it("creates a CITIZEN account and returns user + token", async () => {
    const res = await request(app).post("/api/auth/register").send(validCitizenBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.role).toBe("CITIZEN");
    expect(res.body.data.user.teamNumber).toBeUndefined();
  });

  it("rejects a duplicate email", async () => {
    await request(app).post("/api/auth/register").send(validCitizenBody);
    const res = await request(app).post("/api/auth/register").send(validCitizenBody);

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("EMAIL_IN_USE");
  });

  it("never creates a rescue account from a client-supplied role field", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validCitizenBody, role: "RESCUE_TEAM" });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe("CITIZEN");
  });
});

describe("POST /api/auth/register/rescue", () => {
  it("creates a RESCUE_TEAM account with a unique Team Number", async () => {
    const res = await request(app).post("/api/auth/register/rescue").send(validRescueBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe("RESCUE_TEAM");
    expect(res.body.data.user.teamNumber).toBe(validRescueBody.teamNumber);
  });

  it("rejects a duplicate Team Number", async () => {
    await request(app).post("/api/auth/register/rescue").send(validRescueBody);
    const res = await request(app)
      .post("/api/auth/register/rescue")
      .send({ ...validRescueBody, email: "another@example.com" });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("TEAM_NUMBER_IN_USE");
  });

  it("requires a Team Number", async () => {
    const { teamNumber: _teamNumber, ...body } = validRescueBody;
    const res = await request(app).post("/api/auth/register/rescue").send(body);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe("POST /api/auth/login/citizen", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(validCitizenBody);
  });

  it("logs in a CITIZEN with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login/citizen")
      .send({ email: validCitizenBody.email, password: validCitizenBody.password });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("CITIZEN");
  });

  it("rejects a RESCUE_TEAM account", async () => {
    await prisma.user.deleteMany();
    await request(app).post("/api/auth/register/rescue").send(validRescueBody);

    const res = await request(app)
      .post("/api/auth/login/citizen")
      .send({ email: validRescueBody.email, password: validRescueBody.password });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("POST /api/auth/login/rescue", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register/rescue").send(validRescueBody);
  });

  it("logs in a RESCUE_TEAM with email, password, and correct Team Number", async () => {
    const res = await request(app)
      .post("/api/auth/login/rescue")
      .send(validRescueBody);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe("RESCUE_TEAM");
    expect(res.body.data.user.teamNumber).toBe(validRescueBody.teamNumber);
  });

  it("rejects the wrong Team Number", async () => {
    const res = await request(app)
      .post("/api/auth/login/rescue")
      .send({ ...validRescueBody, teamNumber: "RESQ-999" });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });

  it("rejects a CITIZEN account", async () => {
    await prisma.user.deleteMany();
    await request(app).post("/api/auth/register").send(validCitizenBody);

    const res = await request(app)
      .post("/api/auth/login/rescue")
      .send({
        email: validCitizenBody.email,
        password: validCitizenBody.password,
        teamNumber: validRescueBody.teamNumber,
      });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(validCitizenBody);
  });

  it("retains the existing generic login contract for backwards compatibility", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validCitizenBody.email, password: validCitizenBody.password });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("CITIZEN");
  });

  it("rejects invalid credentials generically", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "whatever1" });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("GET /api/me", () => {
  it("returns the authenticated user for a valid token", async () => {
    const registration = await request(app).post("/api/auth/register").send(validCitizenBody);
    const token = registration.body.data.token as string;

    const res = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(validCitizenBody.email);
    expect(res.body.data.role).toBe("CITIZEN");
    expect(res.body.data).not.toHaveProperty("passwordHash");
  });

  it("rejects a request with no token", async () => {
    const res = await request(app).get("/api/me");
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("NO_TOKEN");
  });

  it("rejects an invalid token", async () => {
    const res = await request(app).get("/api/me").set("Authorization", "Bearer not-a-real-token");
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_TOKEN");
  });
});

describe("POST /api/auth/logout", () => {
  it("returns success so the frontend can safely clear local state", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
