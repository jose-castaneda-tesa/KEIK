"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSessionToken = generateSessionToken;
exports.hashSessionToken = hashSessionToken;
exports.isValidSessionToken = isValidSessionToken;
const node_crypto_1 = require("node:crypto");
const env_1 = require("../../config/env");
function generateSessionToken() {
    const token = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const tokenHash = (0, node_crypto_1.createHash)("sha256")
        .update(token, "utf8")
        .digest("hex");
    const expiresAt = new Date(Date.now() +
        env_1.env.security.sessionTtlMinutes * 60 * 1000);
    return {
        token,
        tokenHash,
        expiresAt
    };
}
function hashSessionToken(token) {
    return (0, node_crypto_1.createHash)("sha256")
        .update(token, "utf8")
        .digest("hex");
}
function isValidSessionToken(token) {
    return (typeof token === "string" &&
        /^[a-f0-9]{64}$/.test(token));
}
//# sourceMappingURL=session.js.map