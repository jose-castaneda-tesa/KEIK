
import {
  ResultSetHeader,
  RowDataPacket
} from "mysql2";

import pool from "../../config/database";

import type {
  AdminUser,
  AuthenticatedAdmin
} from "./auth.types";

interface AdminUserRow extends RowDataPacket {
  id: number;
  username: string;
  passwordHash: string;
  isActive: number;
}

interface AuthenticatedAdminRow extends RowDataPacket {
  id: number;
  username: string;
  sessionId: number;
}

export async function findAdminByUsername(
  username: string
): Promise<AdminUser | null> {
  const [rows] = await pool.execute<AdminUserRow[]>(
    `SELECT
       id,
       username,
       password_hash AS passwordHash,
       is_active AS isActive
     FROM admin_users
     WHERE username = ?
     LIMIT 1`,
    [username]
  );

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];

  return {
    id: row.id,
    username: row.username,
    passwordHash: row.passwordHash,
    isActive: Boolean(row.isActive)
  };
}

export async function createAdminSessionAndUpdateLastLogin(
  adminUserId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<number> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [sessionResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO admin_sessions (
         admin_user_id,
         token_hash,
         expires_at
       ) VALUES (?, ?, ?)`,
      [adminUserId, tokenHash, expiresAt]
    );

    const [updateResult] = await connection.execute<ResultSetHeader>(
      `UPDATE admin_users
       SET last_login_at = UTC_TIMESTAMP(3)
       WHERE id = ? AND is_active = 1`,
      [adminUserId]
    );

    if (updateResult.affectedRows !== 1) {
      throw new Error(
        "No fue posible actualizar el último acceso del administrador."
      );
    }

    await connection.commit();

    return sessionResult.insertId;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error("Error revirtiendo transacción de autenticación:", rollbackError);
    }

    throw error;
  } finally {
    connection.release();
  }
}

export async function findActiveSession(
  tokenHash: string
): Promise<AuthenticatedAdmin | null> {
  const [rows] = await pool.execute<AuthenticatedAdminRow[]>(
    `SELECT
       u.id,
       u.username,
       s.id AS sessionId
     FROM admin_sessions s
     INNER JOIN admin_users u
       ON u.id = s.admin_user_id
     WHERE s.token_hash = ?
       AND s.revoked_at IS NULL
       AND s.expires_at > UTC_TIMESTAMP(3)
       AND u.is_active = 1
     LIMIT 1`,
    [tokenHash]
  );

  if (rows.length === 0) {
    return null;
  }

  return {
    id: rows[0].id,
    username: rows[0].username,
    sessionId: rows[0].sessionId
  };
}

export async function revokeAdminSession(
  tokenHash: string
): Promise<void> {
  await pool.execute(
    `UPDATE admin_sessions
     SET revoked_at = UTC_TIMESTAMP(3)
     WHERE token_hash = ?
       AND revoked_at IS NULL`,
    [tokenHash]
  );
}
