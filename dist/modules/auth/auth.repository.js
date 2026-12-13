"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findAdminByUsername = findAdminByUsername;
exports.createAdminSessionAndUpdateLastLogin = createAdminSessionAndUpdateLastLogin;
exports.findActiveSession = findActiveSession;
exports.revokeAdminSession = revokeAdminSession;
const database_1 = __importDefault(require("../../config/database"));
async function findAdminByUsername(username) {
    const [rows] = await database_1.default.execute(`SELECT
       id,
       username,
       password_hash AS passwordHash,
       is_active AS isActive
     FROM admin_users
     WHERE username = ?
     LIMIT 1`, [username]);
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
async function createAdminSessionAndUpdateLastLogin(adminUserId, tokenHash, expiresAt) {
    const connection = await database_1.default.getConnection();
    try {
        await connection.beginTransaction();
        const [sessionResult] = await connection.execute(`INSERT INTO admin_sessions (
         admin_user_id,
         token_hash,
         expires_at
       ) VALUES (?, ?, ?)`, [adminUserId, tokenHash, expiresAt]);
        const [updateResult] = await connection.execute(`UPDATE admin_users
       SET last_login_at = UTC_TIMESTAMP(3)
       WHERE id = ? AND is_active = 1`, [adminUserId]);
        if (updateResult.affectedRows !== 1) {
            throw new Error("No fue posible actualizar el último acceso del administrador.");
        }
        await connection.commit();
        return sessionResult.insertId;
    }
    catch (error) {
        try {
            await connection.rollback();
        }
        catch (rollbackError) {
            console.error("Error revirtiendo transacción de autenticación:", rollbackError);
        }
        throw error;
    }
    finally {
        connection.release();
    }
}
async function findActiveSession(tokenHash) {
    const [rows] = await database_1.default.execute(`SELECT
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
     LIMIT 1`, [tokenHash]);
    if (rows.length === 0) {
        return null;
    }
    return {
        id: rows[0].id,
        username: rows[0].username,
        sessionId: rows[0].sessionId
    };
}
async function revokeAdminSession(tokenHash) {
    await database_1.default.execute(`UPDATE admin_sessions
     SET revoked_at = UTC_TIMESTAMP(3)
     WHERE token_hash = ?
       AND revoked_at IS NULL`, [tokenHash]);
}
//# sourceMappingURL=auth.repository.js.map