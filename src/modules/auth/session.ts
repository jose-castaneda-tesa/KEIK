
import {
  createHash,
  randomBytes
} from "node:crypto";

import { env } from "../../config/env";
import type { SessionToken } from "./auth.types";

export function generateSessionToken(): SessionToken {
  const token = randomBytes(32).toString("hex");

  const tokenHash = createHash("sha256")
    .update(token, "utf8")
    .digest("hex");

  const expiresAt = new Date(
    Date.now() +
    env.security.sessionTtlMinutes * 60 * 1000
  );

  return {
    token,
    tokenHash,
    expiresAt
  };
}

export function hashSessionToken(token: string): string {
  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}

export function isValidSessionToken(token: unknown): token is string {
  return (
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token)
  );
}
