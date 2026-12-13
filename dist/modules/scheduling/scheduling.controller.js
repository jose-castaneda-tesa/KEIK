"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getScheduleSettingsController = exports.getAvailabilityController = void 0;
const scheduling_service_1 = require("./scheduling.service");
const scheduling_validation_1 = require("./scheduling.validation");
const getAvailabilityController = async (req, res, next) => {
    try {
        const date = req.params.date;
        if (typeof date !== "string") {
            throw new scheduling_validation_1.SchedulingValidationError("La fecha proporcionada no es válida.");
        }
        const availability = await (0, scheduling_service_1.getAvailabilityForDate)(date);
        return res.status(200).json({
            status: "ok",
            data: availability
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.getAvailabilityController = getAvailabilityController;
const getScheduleSettingsController = async (_req, res, next) => {
    try {
        const configuration = await (0, scheduling_service_1.getScheduleConfiguration)();
        return res.status(200).json({
            status: "ok",
            data: configuration
        });
    }
    catch (error) {
        return next(error);
    }
};
exports.getScheduleSettingsController = getScheduleSettingsController;
//# sourceMappingURL=scheduling.controller.js.map