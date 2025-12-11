/**
 * Utility functions for parsing and manipulating time strings
 */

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
export function parseTimeString(timeString: string): {
  hours: number;
  minutes: number;
  isValid: boolean;
} {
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
