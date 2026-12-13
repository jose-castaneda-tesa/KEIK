"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationError = void 0;
exports.loginAdmin = loginAdmin;
exports.authenticateAdmin = authenticateAdmin;
exports.logoutAdmin = logoutAdmin;
const node_crypto_1 = require("node:crypto");
const argon2_1 = __importDefault(require("argon2"));
const auth_repository_1 = require("./auth.repository");
const session_1 = require("./session");
// Hash ficticio generado una sola vez por proceso.
// Permite ejecutar Argon2 incluso cuando el usuario no existe
// o se encuentra desactivado.
const dummyPasswordHashPromise = argon2_1.default.hash((0, node_crypto_1.randomBytes)(32).toString("hex"), {
    type: argon2_1.default.argon2id
});
class AuthenticationError extends Error {
    constructor() {
        super("Usuario o contraseña incorrectos.");
        this.name = "AuthenticationError";
    }
}
exports.AuthenticationError = AuthenticationError;
async function loginAdmin(credentials) {
    const user = await (0, auth_repository_1.findAdminByUsername)(credentials.username);
    const dummyPasswordHash = await dummyPasswordHashPromise;
    const passwordHash = user && user.isActive
        ? user.passwordHash
        : dummyPasswordHash;
    const passwordMatches = await argon2_1.default.verify(passwordHash, credentials.password);
    if (!user || !user.isActive || !passwordMatches) {
        throw new AuthenticationError();
    }
    const sessionToken = (0, session_1.generateSessionToken)();
    const sessionId = await (0, auth_repository_1.createAdminSessionAndUpdateLastLogin)(user.id, sessionToken.tokenHash, sessionToken.expiresAt);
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
async function authenticateAdmin(token) {
    const tokenHash = (0, session_1.hashSessionToken)(token);
    return (0, auth_repository_1.findActiveSession)(tokenHash);
}
async function logoutAdmin(token) {
    const tokenHash = (0, session_1.hashSessionToken)(token);
    await (0, auth_repository_1.revokeAdminSession)(tokenHash);
}
//# sourceMappingURL=auth.service.js.map