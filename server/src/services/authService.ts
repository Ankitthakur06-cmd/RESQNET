import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { User } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import type {
  AuthResponsePayload,
  JwtPayload,
  LoginRequestBody,
  PublicUser,
  RegisterRequestBody,
  RegisterRescueRequestBody,
  RescueLoginRequestBody,
} from "../types/auth.types.js";

const SALT_ROUNDS = 12;

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? undefined,
    teamNumber: user.teamNumber ?? undefined,
    createdAt: user.createdAt.toISOString(),
  };
}

function issueToken(user: User): string {
  const payload: JwtPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as jwt.SignOptions);
}

const invalidCredentials = () =>
  AppError.unauthorized("Invalid email or password.", "INVALID_CREDENTIALS");

export const authService = {
  async register(body: RegisterRequestBody): Promise<AuthResponsePayload> {
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      throw AppError.conflict("An account with this email already exists.", "EMAIL_IN_USE");
    }

    const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash,
        role: "CITIZEN",
        phone: body.phone,
      },
    });

    return { user: toPublicUser(user), token: issueToken(user) };
  },

  async registerRescue(body: RegisterRescueRequestBody): Promise<AuthResponsePayload> {
    const existingEmail = await prisma.user.findUnique({ where: { email: body.email } });
    if (existingEmail) {
      throw AppError.conflict("An account with this email already exists.", "EMAIL_IN_USE");
    }

    const existingTeam = await prisma.user.findUnique({ where: { teamNumber: body.teamNumber } });
    if (existingTeam) {
      throw AppError.conflict("This Team Number is already registered.", "TEAM_NUMBER_IN_USE");
    }

    const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash,
        role: "RESCUE_TEAM",
        phone: body.phone,
        teamNumber: body.teamNumber,
      },
    });

    return { user: toPublicUser(user), token: issueToken(user) };
  },

  async loginCitizen(body: LoginRequestBody): Promise<AuthResponsePayload> {
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user || user.role !== "CITIZEN") throw invalidCredentials();

    const passwordMatches = await bcrypt.compare(body.password, user.passwordHash);
    if (!passwordMatches) throw invalidCredentials();

    return { user: toPublicUser(user), token: issueToken(user) };
  },

  /**
   * Backwards-compatible generic login used by older clients and operational
   * helpers. It authenticates either role; role-specific endpoints remain
   * strict and are used by the dedicated login screens.
   */
  async login(body: LoginRequestBody): Promise<AuthResponsePayload> {
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) throw invalidCredentials();

    const passwordMatches = await bcrypt.compare(body.password, user.passwordHash);
    if (!passwordMatches) throw invalidCredentials();

    return { user: toPublicUser(user), token: issueToken(user) };
  },

  async loginRescue(body: RescueLoginRequestBody): Promise<AuthResponsePayload> {
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user || user.role !== "RESCUE_TEAM" || user.teamNumber !== body.teamNumber) {
      throw invalidCredentials();
    }

    const passwordMatches = await bcrypt.compare(body.password, user.passwordHash);
    if (!passwordMatches) throw invalidCredentials();

    return { user: toPublicUser(user), token: issueToken(user) };
  },

  async getPublicUserById(userId: string): Promise<PublicUser> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw AppError.unauthorized("Account no longer exists.", "USER_NOT_FOUND");
    }
    return toPublicUser(user);
  },
};
