
import { randomBytes } from "node:crypto";
import argon2 from "argon2";

import {
  createAdminSessionAndUpdateLastLogin,
  findAdminByUsername,
  findActiveSession,
  revokeAdminSession
} from "./auth.repository";

import {
  generateSessionToken,
  hashSessionToken
} from "./session";

import type {
  AuthenticatedAdmin,
  LoginCredentials
} from "./auth.types";

// Hash ficticio generado una sola vez por proceso.
// Permite ejecutar Argon2 incluso cuando el usuario no existe
// o se encuentra desactivado.
const dummyPasswordHashPromise = argon2.hash(
  randomBytes(32).toString("hex"),
  {
    type: argon2.argon2id
  }
);

export class AuthenticationError extends Error {
  constructor() {
    super("Usuario o contraseña incorrectos.");
    this.name = "AuthenticationError";
  }
}

export interface AdminLoginSession {
  admin: AuthenticatedAdmin;
  token: string;
  expiresAt: Date;
}

export async function loginAdmin(
  credentials: LoginCredentials
): Promise<AdminLoginSession> {
  const user = await findAdminByUsername(credentials.username);

  const dummyPasswordHash = await dummyPasswordHashPromise;

  const passwordHash =
    user && user.isActive
      ? user.passwordHash
      : dummyPasswordHash;

  const passwordMatches = await argon2.verify(
    passwordHash,
    credentials.password
  );

  if (!user || !user.isActive || !passwordMatches) {
    throw new AuthenticationError();
  }

  const sessionToken = generateSessionToken();

  const sessionId = await createAdminSessionAndUpdateLastLogin(
    user.id,
    sessionToken.tokenHash,
    sessionToken.expiresAt
  );

  return {
    admin: {
      id: user.id,
      username: user.username,
      sessionId
    },
    token: sessionToken.token,
    expiresAt: sessionToken.expiresAt
  };
}

export async function authenticateAdmin(
  token: string
): Promise<AuthenticatedAdmin | null> {
  const tokenHash = hashSessionToken(token);

  return findActiveSession(tokenHash);
}

export async function logoutAdmin(
  token: string
): Promise<void> {
  const tokenHash = hashSessionToken(token);

  await revokeAdminSession(tokenHash);
}
