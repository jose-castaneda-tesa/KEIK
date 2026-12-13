"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
(0, dotenv_1.config)({
    path: (0, node_path_1.resolve)(process.cwd(), "../.env")
});
const requiredVariables = [
    "MYSQL_USER",
    "MYSQL_PASSWORD",
    "MYSQL_DATABASE"
];
function readPositiveInteger(name, defaultValue) {
    const value = Number(process.env[name] ?? defaultValue);
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`${name} debe ser un entero positivo.`);
    }
    return value;
}
function readBoolean(name, defaultValue) {
    const value = process.env[name];
    if (value === undefined || value.trim() === "") {
        return defaultValue;
    }
    if (value === "true")
        return true;
    if (value === "false")
        return false;
    throw new Error(`${name} debe ser true o false.`);
}
function validateEnvironment() {
    const missingVariables = requiredVariables.filter((name) => !process.env[name]?.trim());
    if (missingVariables.length > 0) {
        throw new Error(`Faltan variables de entorno obligatorias: ${missingVariables.join(", ")}`);
    }
    const port = Number(process.env.API_PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("API_PORT debe ser un puerto vÃ¡lido.");
    }
    const databasePort = Number(process.env.DB_PORT || 3306);
    if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
        throw new Error("DB_PORT debe ser un puerto vÃ¡lido.");
    }
    const corsOrigin = process.env.CORS_ORIGIN || "";
    if (corsOrigin) {
        try {
            new URL(corsOrigin);
        }
        catch {
            throw new Error("CORS_ORIGIN debe ser una URL vÃ¡lida.");
        }
    }
    const cookieName = process.env.SESSION_COOKIE_NAME || "keik_admin_session";
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cookieName)) {
        throw new Error("SESSION_COOKIE_NAME contiene caracteres no permitidos.");
    }
    readPositiveInteger("SESSION_TTL_MINUTES", 480);
    readPositiveInteger("LOGIN_RATE_LIMIT_WINDOW_MINUTES", 15);
    readPositiveInteger("LOGIN_RATE_LIMIT_MAX", 5);
}
validateEnvironment();
const nodeEnv = process.env.NODE_ENV || "development";
exports.env = Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === "production",
    apiPort: Number(process.env.API_PORT || 3000),
    corsOrigin: process.env.CORS_ORIGIN || "",
    security: Object.freeze({
        sessionTtlMinutes: readPositiveInteger("SESSION_TTL_MINUTES", 480),
        sessionCookieName: process.env.SESSION_COOKIE_NAME || "keik_admin_session",
        cookieSecure: readBoolean("COOKIE_SECURE", nodeEnv === "production"),
        loginRateLimitWindowMinutes: readPositiveInteger("LOGIN_RATE_LIMIT_WINDOW_MINUTES", 15),
        loginRateLimitMax: readPositiveInteger("LOGIN_RATE_LIMIT_MAX", 5)
    }),
    database: Object.freeze({
        host: process.env.DB_HOST || "mysql",
        port: Number(process.env.DB_PORT || 3306),
        name: process.env.MYSQL_DATABASE,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD
    })
});
//# sourceMappingURL=env.js.map