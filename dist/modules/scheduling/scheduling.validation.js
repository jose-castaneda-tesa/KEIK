"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulingValidationError = void 0;
exports.validateDate = validateDate;
exports.validateTime = validateTime;
exports.validateReason = validateReason;
exports.validateScheduleSettingsUpdate = validateScheduleSettingsUpdate;
class SchedulingValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "SchedulingValidationError";
    }
}
exports.SchedulingValidationError = SchedulingValidationError;
function isPlainObject(value) {
    return (typeof value === "object" &&
        value !== null &&
        !Array.isArray(value));
}
function parseInteger(value, field, minimum, maximum) {
    if (typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < minimum ||
        value > maximum) {
        throw new SchedulingValidationError(`${field} debe ser un número entero entre ${minimum} y ${maximum}.`);
    }
    return value;
}
function validateDate(value) {
    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new SchedulingValidationError("La fecha debe tener el formato YYYY-MM-DD.");
    }
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (parsed.getUTCFullYear() !== year ||
        parsed.getUTCMonth() !== month - 1 ||
        parsed.getUTCDate() !== day) {
        throw new SchedulingValidationError("La fecha indicada no es válida.");
    }
    return value;
}
function validateTime(value) {
    if (typeof value !== "string" ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)) {
        throw new SchedulingValidationError("La hora debe tener el formato HH:mm o HH:mm:ss.");
    }
    return value.length === 5 ? `${value}:00` : value;
}
function validateReason(value) {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== "string") {
        throw new SchedulingValidationError("El motivo debe ser un texto.");
    }
    const reason = value.trim();
    if (reason.length > 255) {
        throw new SchedulingValidationError("El motivo no puede superar los 255 caracteres.");
    }
    return reason || null;
}
function timeToMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
}
function validateScheduleSettingsUpdate(input) {
    if (!isPlainObject(input)) {
        throw new SchedulingValidationError("La configuración debe ser un objeto.");
    }
    const allowedFields = new Set([
        "startTime",
        "endTime",
        "intervalMinutes",
        "minimumAdvanceDays",
        "generalDailyLimit"
    ]);
    for (const field of Object.keys(input)) {
        if (!allowedFields.has(field)) {
            throw new SchedulingValidationError(`El campo '${field}' no está permitido.`);
        }
    }
    if (Object.keys(input).length === 0) {
        throw new SchedulingValidationError("Debe proporcionar al menos un campo para actualizar.");
    }
    const result = {};
    if (Object.hasOwn(input, "startTime")) {
        result.startTime = validateTime(input.startTime);
    }
    if (Object.hasOwn(input, "endTime")) {
        result.endTime = validateTime(input.endTime);
    }
    if (Object.hasOwn(input, "intervalMinutes")) {
        result.intervalMinutes = parseInteger(input.intervalMinutes, "intervalMinutes", 1, 1440);
    }
    if (Object.hasOwn(input, "minimumAdvanceDays")) {
        result.minimumAdvanceDays = parseInteger(input.minimumAdvanceDays, "minimumAdvanceDays", 0, 65535);
    }
    if (Object.hasOwn(input, "generalDailyLimit")) {
        result.generalDailyLimit = parseInteger(input.generalDailyLimit, "generalDailyLimit", 0, 4294967295);
    }
    if (result.startTime !== undefined &&
        result.endTime !== undefined &&
        timeToMinutes(result.endTime) <= timeToMinutes(result.startTime)) {
        throw new SchedulingValidationError("La hora de cierre debe ser posterior a la hora de apertura.");
    }
    return result;
}
//# sourceMappingURL=scheduling.validation.js.map