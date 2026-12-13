"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const routes_1 = __importDefault(require("./routes"));
const not_found_1 = __importDefault(require("./middleware/not-found"));
const error_handler_1 = __importDefault(require("./middleware/error-handler"));
const csrf_protection_1 = __importDefault(require("./middleware/csrf-protection"));
const database_1 = __importDefault(require("./config/database"));
const app = (0, express_1.default)();
app.disable("x-powered-by");
app.use((0, helmet_1.default)());
// CORS: permite cookies únicamente desde el frontend autorizado.
app.use((0, cors_1.default)({
    origin: env_1.env.corsOrigin,
    credentials: true
}));
app.use(express_1.default.json({
    limit: "1mb"
}));
// Protección CSRF para las solicitudes que modifican información.
app.use("/api", csrf_protection_1.default);
// Rutas principales de la API.
app.use("/api", routes_1.default);
// Manejo de rutas inexistentes.
app.use(not_found_1.default);
// Manejo centralizado de errores.
app.use(error_handler_1.default);
const server = app.listen(env_1.env.apiPort, "0.0.0.0", () => {
    console.log(`KEIK API listening on port ${env_1.env.apiPort}`);
});
async function shutdown() {
    console.log("Shutting down KEIK API...");
    server.close(async () => {
        try {
            await database_1.default.end();
            process.exit(0);
        }
        catch (error) {
            console.error("Error closing database pool:", error);
            process.exit(1);
        }
    });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
//# sourceMappingURL=server.js.map