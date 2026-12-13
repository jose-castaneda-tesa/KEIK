"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getScheduleConfiguration = getScheduleConfiguration;
exports.getAvailabilityForDate = getAvailabilityForDate;
const scheduling_repository_1 = require("./scheduling.repository");
const scheduling_validation_1 = require("./scheduling.validation");
const BUSINESS_TIME_ZONE = "America/Guayaquil";
function getBusinessDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: BUSINESS_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;
    if (!year || !month || !day) {
        throw new Error("No se pudo determinar la fecha local del negocio.");
    }
    return `${year}-${month}-${day}`;
}
function dateToDayNumber(date) {
    const [year, month, day] = date.split("-").map(Number);
    return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}
function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}
function minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}:00`;
}
function getEffectiveDailyLimit(settings, overrideLimit) {
    if (overrideLimit !== null) {
        return overrideLimit;
    }
    return settings.generalDailyLimit === 0
        ? null
        : settings.generalDailyLimit;
}
async function getScheduleConfiguration() {
    const [settings] = await Promise.all([
        (0, scheduling_repository_1.getScheduleSettings)()
    ]);
    return { settings };
}
async function getAvailabilityForDate(date) {
    const validatedDate = (0, scheduling_validation_1.validateDate)(date);
    const settings = await (0, scheduling_repository_1.getScheduleSettings)();
    const businessDate = getBusinessDate();
    const daysUntilDate = dateToDayNumber(validatedDate) - dateToDayNumber(businessDate);
    if (daysUntilDate < settings.minimumAdvanceDays) {
        return {
            date: validatedDate,
            available: false,
            reason: `La solicitud debe realizarse con al menos ${settings.minimumAdvanceDays} días calendario de anticipación.`,
            slots: []
        };
    }
    const [blockedDate, blockedSlots, capacity] = await Promise.all([
        (0, scheduling_repository_1.getBlockedDate)(validatedDate),
        (0, scheduling_repository_1.getBlockedSlots)(validatedDate),
        (0, scheduling_repository_1.getDailyCapacity)(validatedDate)
    ]);
    if (blockedDate) {
        return {
            date: validatedDate,
            available: false,
            reason: blockedDate.reason || "La fecha no está disponible.",
            slots: []
        };
    }
    const effectiveLimit = getEffectiveDailyLimit(settings, capacity.maximumConfirmedOrders);
    const capacityReached = effectiveLimit !== null &&
        capacity.confirmedCount >= effectiveLimit;
    const blockedTimes = new Set(blockedSlots.map((slot) => slot.startTime.slice(0, 8)));
    const startMinutes = timeToMinutes(settings.startTime);
    const endMinutes = timeToMinutes(settings.endTime);
    const slots = [];
    for (let currentMinutes = startMinutes; currentMinutes < endMinutes; currentMinutes += settings.intervalMinutes) {
        const time = minutesToTime(currentMinutes);
        const isBlocked = blockedTimes.has(time);
        let reason = null;
        if (capacityReached) {
            reason = "Se alcanzó la capacidad máxima de pedidos para esta fecha.";
        }
        else if (isBlocked) {
            reason = "Este horario está bloqueado.";
        }
        slots.push({
            time,
            available: !capacityReached && !isBlocked,
            reason
        });
    }
    const hasAvailableSlots = slots.some((slot) => slot.available);
    let reason = null;
    if (capacityReached) {
        reason = "Se alcanzó la capacidad máxima de pedidos para esta fecha.";
    }
    else if (slots.length === 0) {
        reason = "No existen horarios configurados para esta fecha.";
    }
    else if (!hasAvailableSlots) {
        reason = "No hay horarios disponibles para esta fecha.";
    }
    return {
        date: validatedDate,
        available: hasAvailableSlots,
        reason,
        slots
    };
}
//# sourceMappingURL=scheduling.service.js.map