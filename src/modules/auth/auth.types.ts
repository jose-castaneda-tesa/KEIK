
export interface AdminUser {
  id: number;
  username: string;
  passwordHash: string;
  isActive: boolean;
}

export interface AdminSession {
  id: number;
  adminUserId: number;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt: Date | null;
}

export interface AuthenticatedAdmin {
  id: number;
  username: string;
  sessionId: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface SessionToken {
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface AuthenticatedRequest {
  admin?: AuthenticatedAdmin;
}

export interface LoginResult {
  authenticated: boolean;
  admin?: AuthenticatedAdmin;
}
