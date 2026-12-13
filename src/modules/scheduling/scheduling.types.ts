export interface ScheduleSettings {
  id: 1;
  startTime: string;
  endTime: string;
  intervalMinutes: number;
  minimumAdvanceDays: number;
  generalDailyLimit: number;
  updatedAt: Date;
}

export interface ScheduleSettingsUpdate {
  startTime?: string;
  endTime?: string;
  intervalMinutes?: number;
  minimumAdvanceDays?: number;
  generalDailyLimit?: number;
}

export interface BlockedDate {
  id: number;
  blockedDate: string;
  reason: string | null;
  createdAt: Date;
}

export interface BlockedSlot {
  id: number;
  blockedDate: string;
  startTime: string;
  reason: string | null;
  createdAt: Date;
}

export interface DailyCapacity {
  capacityDate: string;
  confirmedCount: number;
  maximumConfirmedOrders: number | null;
  effectiveLimit: number | null;
  remainingCapacity: number | null;
}

export interface AvailableSlot {
  time: string;
  available: boolean;
  reason: string | null;
}

export interface DailyAvailability {
  date: string;
  available: boolean;
  reason: string | null;
  slots: AvailableSlot[];
}
