import type { RowDataPacket } from "mysql2";
import pool from "../../config/database";
import type {
  ScheduleSettings,
  BlockedDate,
  BlockedSlot,
  DailyCapacity
} from "./scheduling.types";
import {
  validateDate,
  validateTime
} from "./scheduling.validation";

interface ScheduleSettingsRow extends RowDataPacket {
  id: number;
  start_time: string;
  end_time: string;
  interval_minutes: number;
  minimum_advance_days: number;
  general_daily_limit: number;
  updated_at: Date;
}

interface BlockedDateRow extends RowDataPacket {
  id: number;
  blocked_date: string;
  reason: string | null;
  created_at: Date;
}

interface BlockedSlotRow extends RowDataPacket {
  id: number;
  blocked_date: string;
  start_time: string;
  reason: string | null;
  created_at: Date;
}

interface DailyCapacityRow extends RowDataPacket {
  capacity_date: string;
  confirmed_count: number;
  maximum_confirmed_orders: number | null;
}

export async function getScheduleSettings(): Promise<ScheduleSettings> {
  const [rows] = await pool.execute<ScheduleSettingsRow[]>(
    `SELECT id, start_time, end_time, interval_minutes,
      minimum_advance_days, general_daily_limit, updated_at
     FROM schedule_settings
     WHERE id = 1
     LIMIT 1`
  );

  const row = rows[0];

  if (!row) {
    throw new Error("No se encontró la configuración de programación.");
  }

  return {
    id: 1,
    startTime: String(row.start_time),
    endTime: String(row.end_time),
    intervalMinutes: Number(row.interval_minutes),
    minimumAdvanceDays: Number(row.minimum_advance_days),
    generalDailyLimit: Number(row.general_daily_limit),
    updatedAt: row.updated_at
  };
}

export async function getBlockedDates(): Promise<BlockedDate[]> {
  const [rows] = await pool.execute<BlockedDateRow[]>(
    `SELECT id,
      DATE_FORMAT(blocked_date, '%Y-%m-%d') AS blocked_date,
      reason,
      created_at
     FROM blocked_dates
     ORDER BY blocked_date ASC`
  );

  return rows.map((row) => ({
    id: Number(row.id),
    blockedDate: row.blocked_date,
    reason: row.reason,
    createdAt: row.created_at
  }));
}

export async function getBlockedDate(date: string): Promise<BlockedDate | null> {
  const validatedDate = validateDate(date);

  const [rows] = await pool.execute<BlockedDateRow[]>(
    `SELECT id,
      DATE_FORMAT(blocked_date, '%Y-%m-%d') AS blocked_date,
      reason,
      created_at
     FROM blocked_dates
     WHERE blocked_date = ?
     LIMIT 1`,
    [validatedDate]
  );

  const row = rows[0];

  if (!row) return null;

  return {
    id: Number(row.id),
    blockedDate: row.blocked_date,
    reason: row.reason,
    createdAt: row.created_at
  };
}

export async function getBlockedSlots(date: string): Promise<BlockedSlot[]> {
  const validatedDate = validateDate(date);

  const [rows] = await pool.execute<BlockedSlotRow[]>(
    `SELECT id,
      DATE_FORMAT(blocked_date, '%Y-%m-%d') AS blocked_date,
      start_time,
      reason,
      created_at
     FROM blocked_slots
     WHERE blocked_date = ?
     ORDER BY start_time ASC`,
    [validatedDate]
  );

  return rows.map((row) => ({
    id: Number(row.id),
    blockedDate: row.blocked_date,
    startTime: String(row.start_time),
    reason: row.reason,
    createdAt: row.created_at
  }));
}

export async function getBlockedSlot(
  date: string,
  time: string
): Promise<BlockedSlot | null> {
  const validatedDate = validateDate(date);
  const validatedTime = validateTime(time);

  const [rows] = await pool.execute<BlockedSlotRow[]>(
    `SELECT id,
      DATE_FORMAT(blocked_date, '%Y-%m-%d') AS blocked_date,
      start_time,
      reason,
      created_at
     FROM blocked_slots
     WHERE blocked_date = ?
       AND start_time = ?
     LIMIT 1`,
    [validatedDate, validatedTime]
  );

  const row = rows[0];

  if (!row) return null;

  return {
    id: Number(row.id),
    blockedDate: row.blocked_date,
    startTime: String(row.start_time),
    reason: row.reason,
    createdAt: row.created_at
  };
}

export async function getDailyCapacity(date: string): Promise<DailyCapacity> {
  const validatedDate = validateDate(date);

  const [rows] = await pool.execute<DailyCapacityRow[]>(
    `SELECT
       DATE_FORMAT(capacity_usage.capacity_date, '%Y-%m-%d') AS capacity_date,
       capacity_usage.confirmed_count,
       overrides.maximum_confirmed_orders
     FROM (
       SELECT
         CAST(? AS DATE) AS capacity_date,
         COALESCE(
           (
             SELECT dcu.confirmed_count
             FROM daily_capacity_usage AS dcu
             WHERE dcu.capacity_date = CAST(? AS DATE)
           ),
           0
         ) AS confirmed_count
     ) AS capacity_usage
     LEFT JOIN daily_capacity_overrides AS overrides
       ON overrides.capacity_date = capacity_usage.capacity_date`,
    [validatedDate, validatedDate]
  );

  const row = rows[0];

  if (!row) {
    throw new Error("No se pudo consultar la capacidad diaria.");
  }

  const confirmedCount = Number(row.confirmed_count);

  const maximumConfirmedOrders =
    row.maximum_confirmed_orders === null
      ? null
      : Number(row.maximum_confirmed_orders);

  return {
    capacityDate: row.capacity_date,
    confirmedCount,
    maximumConfirmedOrders,
    effectiveLimit: maximumConfirmedOrders,
    remainingCapacity: maximumConfirmedOrders === null
      ? null
      : Math.max(0, maximumConfirmedOrders - confirmedCount)
  };
}
