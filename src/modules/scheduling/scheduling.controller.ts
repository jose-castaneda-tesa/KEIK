import type { RequestHandler } from "express";

import {
  getAvailabilityForDate,
  getScheduleConfiguration
} from "./scheduling.service";

import { SchedulingValidationError } from "./scheduling.validation";

export const getAvailabilityController: RequestHandler =
  async (req, res, next) => {
    try {
      const date = req.params.date;

      if (typeof date !== "string") {
        throw new SchedulingValidationError(
          "La fecha proporcionada no es válida."
        );
      }

      const availability = await getAvailabilityForDate(date);

      return res.status(200).json({
        status: "ok",
        data: availability
      });
    } catch (error) {
      return next(error);
    }
  };

export const getScheduleSettingsController: RequestHandler =
  async (_req, res, next) => {
    try {
      const configuration = await getScheduleConfiguration();

      return res.status(200).json({
        status: "ok",
        data: configuration
      });
    } catch (error) {
      return next(error);
    }
  };
