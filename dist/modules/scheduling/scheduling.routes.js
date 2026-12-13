"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = __importDefault(require("../auth/auth.middleware"));
const scheduling_controller_1 = require("./scheduling.controller");
const router = (0, express_1.Router)();
// Consulta pública de disponibilidad por fecha.
router.get("/availability/:date", scheduling_controller_1.getAvailabilityController);
// Consulta administrativa de la configuración.
router.get("/admin/settings", auth_middleware_1.default, scheduling_controller_1.getScheduleSettingsController);
exports.default = router;
//# sourceMappingURL=scheduling.routes.js.map