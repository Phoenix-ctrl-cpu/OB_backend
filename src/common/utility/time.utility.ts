/**
 * Utility functions for parsing and manipulating time strings
 */

/**
 * Format duration in minutes to a readable string
 * @param minutes Duration in minutes
 * @returns Formatted duration string (e.g., "1 hour 30 minutes", "2 hours", "45 minutes")
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0 && mins > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""} ${mins} minute${mins > 1 ? "s" : ""}`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""}`;
  } else {
    return `${mins} minute${mins > 1 ? "s" : ""}`;
  }
}

/**
 * Helper function to convert hours and minutes to total minutes from midnight
 * @param hours Hours (0-23)
 * @param minutes Minutes (0-59)
 * @returns Total minutes from midnight, or null if invalid
 */
export function hoursMinutesToMinutes(
  hours: number,
  minutes: number,
): number | null {
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Helper function to parse time string (HH:MM format) and validate format
 * @param timeString Time in HH:MM format
 * @returns Object with hours, minutes, and isValid flag
 */
export function parseTimeString(timeString: string | null | undefined): {
  hours: number;
  minutes: number;
  isValid: boolean;
} {
  if (!timeString) {
    return { hours: 0, minutes: 0, isValid: false };
  }

  const timeParts = timeString.split(":");
  if (timeParts.length !== 2) {
    return { hours: 0, minutes: 0, isValid: false };
  }

  const hours = Number(timeParts[0]);
  const minutes = Number(timeParts[1]);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return { hours: 0, minutes: 0, isValid: false };
  }

  return { hours, minutes, isValid: true };
}

/**
 * Helper function to parse time string and convert to minutes from midnight
 * Supports both HH:MM format and full datetime strings (e.g., '2000-01-01 15:15:00.000000000 Z')
 * @param timeString Time in HH:MM format or full datetime string
 * @returns Total minutes from midnight, or null if invalid
 */
export function parseTimeToMinutes(
  timeString: string | null | undefined,
): number | null {
  if (!timeString) {
    return null;
  }

  // Try parsing as a datetime string first (e.g., '2000-01-01 15:15:00.000000000 Z')
  const dateTimeRegex = /(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;
  const dateMatch = dateTimeRegex.exec(timeString);
  if (dateMatch) {
    const hours = Number(dateMatch[2]);
    const minutes = Number(dateMatch[3]);
    const result = hoursMinutesToMinutes(hours, minutes);
    if (result !== null) {
      return result;
    }
  }

  // Fall back to HH:MM format parsing
  const timeParts = timeString.split(":");
  if (timeParts.length >= 2) {
    const hours = Number(timeParts[0]);
    const minutes = Number(timeParts[1]);
    return hoursMinutesToMinutes(hours, minutes);
  }

  return null;
}

/**
 * Normalize time string to HH:MM:SS format
 * Supports both datetime strings (e.g., '2000-01-01 20:00:00.000000000 Z') and time-only strings (e.g., '16:25:00' or '16:25')
 * @param timeString Time in various formats (datetime string, HH:MM:SS, or HH:MM)
 * @returns Time in HH:MM:SS format, or undefined if invalid
 */
export function normalizeTimeString(
  timeString: string | null | undefined | unknown,
): string | undefined {
  if (!timeString) {
    return undefined;
  }

  // Ensure we have a string to work with
  let timeStr: string;
  if (typeof timeString === "string") {
    timeStr = timeString;
  } else {
    // Try to convert to string (handles Ruby objects, numbers, etc.)
    timeStr = String(timeString);
    // If conversion resulted in generic object string, return undefined
    if (
      timeStr === "[object Object]" ||
      timeStr === "null" ||
      timeStr === "undefined"
    ) {
      return undefined;
    }
  }

  // Try parsing as a datetime string first (e.g., '2000-01-01 20:00:00.000000000 Z')
  const dateTimeRegex = /(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;
  const dateMatch = dateTimeRegex.exec(timeStr);
  if (dateMatch) {
    const hours = dateMatch[2];
    const minutes = dateMatch[3];
    const seconds = dateMatch[4];
    return `${hours}:${minutes}:${seconds}`;
  }

  // Handle time-only strings (HH:MM:SS or HH:MM)
  const timeParts = timeStr.split(":");
  if (
    (timeParts.length === 2 || timeParts.length === 3) &&
    timeParts.every((part) => /^\d+/.test(part.split(".")[0]))
  ) {
    if (timeParts.length === 2) {
      // HH:MM format - add seconds
      const hours = timeParts[0].padStart(2, "0");
      const minutes = timeParts[1].padStart(2, "0");
      return `${hours}:${minutes}:00`;
    } else if (timeParts.length === 3) {
      // HH:MM:SS format - return as is
      const hours = timeParts[0].padStart(2, "0");
      const minutes = timeParts[1].padStart(2, "0");
      const seconds = timeParts[2].split(".")[0].padStart(2, "0"); // Remove milliseconds if present
      return `${hours}:${minutes}:${seconds}`;
    }
  }

  return undefined;
}

/**
 * Calculate duration in minutes from startTime and endTime
 * Handles cases where endTime might be on the next day (e.g., start 23:00, end 01:00)
 * Supports both HH:MM format and full datetime strings (e.g., '2000-01-01 15:15:00.000000000 Z')
 * @param startTime Start time in HH:MM format or full datetime string
 * @param endTime End time in HH:MM format or full datetime string
 * @returns Duration in minutes, or undefined if times are invalid
 */
export function calculateDurationFromTimes(
  startTime: string | null | undefined,
  endTime: string | null | undefined,
): number | undefined {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null) {
    return undefined;
  }

  // Calculate duration, handling next-day scenarios
  let duration = endMinutes - startMinutes;

  // If endTime is earlier than startTime, assume it's the next day
  if (duration < 0) {
    duration += 24 * 60; // Add 24 hours (1440 minutes)
  }

  return duration;
}

/**
 * Convert a Date object or date string to PST timezone and format as a date string
 * @param date Date object or date string to convert
 * @returns Formatted date string in PST (MM/DD/YYYY format)
 */
export function formatDateToPST(date: Date | string | null): string {
  if (!date) {
    return "N/A";
  }

  const dateObj = typeof date === "string" ? new Date(date) : date;

  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/Los_Angeles",
  });
}

/**
 * Convert a Date object to PST timezone and format as a full date-time string
 * @param date Date object to convert
 * @returns Formatted date-time string in PST with full date and time
 */
export function formatDateTimeToPST(date: Date): string {
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Los_Angeles",
  });
}

/**
 * Convert a Date object to PST timezone and format as a detailed timestamp
 * @param date Date object to convert
 * @returns Formatted timestamp in PST with full date style and long time style
 */
export function formatTimestampToPST(date: Date): string {
  return date.toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: "America/Los_Angeles",
  });
}
