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
 * Uses fixed UTC-8 offset (PST only, no daylight saving time)
 * @param date Date object or date string to convert
 * @returns Formatted date string in PST (MM/DD/YYYY format)
 */
export function formatDateToPST(date: Date | string | null): string {
  if (!date) {
    return "N/A";
  }

  const dateObj = typeof date === "string" ? new Date(date) : date;

  // Convert to PST using fixed UTC-8 offset (no daylight saving)
  const pstDate = new Date(dateObj.getTime() - 8 * 60 * 60 * 1000);

  const year = pstDate.getUTCFullYear();
  const month = String(pstDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(pstDate.getUTCDate()).padStart(2, "0");

  return `${month}/${day}/${year}`;
}

/**
 * Convert a Date object to PST timezone and format as a full date-time string
 * Uses fixed UTC-8 offset (PST only, no daylight saving time)
 * @param date Date object to convert
 * @returns Formatted date-time string in PST with full date and time
 */
export function formatDateTimeToPST(date: Date): string {
  // Convert to PST using fixed UTC-8 offset (no daylight saving)
  const pstDate = new Date(date.getTime() - 8 * 60 * 60 * 1000);

  const year = pstDate.getUTCFullYear();
  const month = String(pstDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(pstDate.getUTCDate()).padStart(2, "0");
  let hours = pstDate.getUTCHours();
  const minutes = String(pstDate.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours || 12; // 0 should be 12
  const hoursStr = String(hours).padStart(2, "0");

  return `${month}/${day}/${year}, ${hoursStr}:${minutes} ${ampm}`;
}

/**
 * Convert a Date object to PST timezone and format as a detailed timestamp
 * Uses fixed UTC-8 offset (PST only, no daylight saving time)
 * @param date Date object to convert
 * @returns Formatted timestamp in PST with full date style and long time style
 */
export function formatTimestampToPST(date: Date): string {
  // Convert to PST using fixed UTC-8 offset (no daylight saving)
  const pstDate = new Date(date.getTime() - 8 * 60 * 60 * 1000);

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayOfWeek = days[pstDate.getUTCDay()];
  const month = months[pstDate.getUTCMonth()];
  const day = pstDate.getUTCDate();
  const year = pstDate.getUTCFullYear();
  let hours = pstDate.getUTCHours();
  const minutes = String(pstDate.getUTCMinutes()).padStart(2, "0");
  const seconds = String(pstDate.getUTCSeconds()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours || 12; // 0 should be 12

  return `${dayOfWeek}, ${month} ${day}, ${year} at ${hours}:${minutes}:${seconds} ${ampm} PST`;
}

/**
 * Convert PST time to UTC time (date remains unchanged)
 * Uses fixed UTC-8 offset (PST only, no daylight saving time)
 * @param pstDateString Date in YYYY-MM-DD format (kept as-is, not converted)
 * @param pstTimeString Time in HH:MM format (PST)
 * @returns Object with original date and UTC time (HH:MM)
 */
export function convertPSTTimeToUTC(
  pstDateString: string,
  pstTimeString: string,
): { date: string; utcTime: string } {
  // Parse the PST date and time
  const [year, month, day] = pstDateString.split("-").map(Number);
  const [hours, minutes] = pstTimeString.split(":").map(Number);

  // Create a UTC Date object representing the PST time
  // PST is UTC-8, so we add 8 hours to convert PST to UTC
  const utcDate = new Date(
    Date.UTC(year, month - 1, day, hours + 8, minutes, 0),
  );

  // Extract UTC time components
  const utcHours = String(utcDate.getUTCHours()).padStart(2, "0");
  const utcMinutes = String(utcDate.getUTCMinutes()).padStart(2, "0");

  return {
    date: pstDateString, // Keep the original PST date unchanged
    utcTime: `${utcHours}:${utcMinutes}`,
  };
}

/**
 * Convert UTC time back to PST time (date remains unchanged)
 * Uses fixed UTC-8 offset (PST only, no daylight saving time)
 * @param dateString Date in YYYY-MM-DD format (kept as-is, not converted)
 * @param utcTimeString Time in HH:MM format (UTC)
 * @returns Object with original date and PST time (HH:MM)
 */
export function convertUTCTimeToPST(
  dateString: string,
  utcTimeString: string,
): { date: string; pstTime: string } {
  // Parse the date and UTC time
  const [year, month, day] = dateString.split("-").map(Number);
  const [hours, minutes] = utcTimeString.split(":").map(Number);

  // Create a UTC Date object
  const utcDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));

  // Convert to PST using fixed UTC-8 offset (no daylight saving)
  // PST is UTC-8, so we subtract 8 hours from UTC to get PST
  const pstDate = new Date(utcDate.getTime() - 8 * 60 * 60 * 1000);

  // Extract PST time components
  const pstHour = pstDate.getUTCHours();
  const pstMinute = pstDate.getUTCMinutes();

  return {
    date: dateString, // Keep the original date unchanged
    pstTime: `${String(pstHour).padStart(2, "0")}:${String(pstMinute).padStart(2, "0")}`,
  };
}

// /**
//  * Convert PST time to UTC time (date remains unchanged)
//  * @param pstDateString Date in YYYY-MM-DD format (kept as-is, not converted)
//  * @param pstTimeString Time in HH:MM format (PST)
//  * @returns Object with original date and UTC time (HH:MM)
//  */
// export function convertPSTTimeToUTC(
//   pstDateString: string,
//   pstTimeString: string,
// ): { date: string; utcTime: string } {
//   // Parse the PST date and time
//   const [year, month, day] = pstDateString.split("-").map(Number);
//   const [hours, minutes] = pstTimeString.split(":").map(Number);

//   // Create a date string that explicitly represents PST time
//   const pstDateTimeString = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;

//   // Create a Date object and interpret it in PST timezone
//   const tempDate = new Date(pstDateTimeString);

//   // Get the PST representation to validate
//   const pstString = tempDate.toLocaleString("en-US", {
//     timeZone: "America/Los_Angeles",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//     hour12: false,
//   });

//   // Parse PST string to get components
//   const [pstDatePart, pstTimePart] = pstString.split(", ");
//   const [pstMonth, pstDay, pstYear] = pstDatePart.split("/").map(Number);
//   const [pstHour, pstMinute] = pstTimePart.split(":").map(Number);

//   // Calculate the offset needed
//   const targetPSTMinutes = hours * 60 + minutes;
//   const actualPSTMinutes = pstHour * 60 + pstMinute;
//   const offsetMinutes = targetPSTMinutes - actualPSTMinutes;

//   // Create the correct date by applying the offset
//   const correctDate = new Date(tempDate.getTime() + offsetMinutes * 60 * 1000);

//   // Also handle date differences
//   const targetPSTDate = new Date(year, month - 1, day);
//   const actualPSTDate = new Date(pstYear, pstMonth - 1, pstDay);
//   const daysDiff = Math.round(
//     (targetPSTDate.getTime() - actualPSTDate.getTime()) / (1000 * 60 * 60 * 24),
//   );

//   const finalDate = new Date(
//     correctDate.getTime() + daysDiff * 24 * 60 * 60 * 1000,
//   );

//   // Extract UTC time components only (ignore date change)
//   const utcHours = String(finalDate.getUTCHours()).padStart(2, "0");
//   const utcMinutes = String(finalDate.getUTCMinutes()).padStart(2, "0");

//   return {
//     date: pstDateString, // Keep the original PST date unchanged
//     utcTime: `${utcHours}:${utcMinutes}`,
//   };
// }

// /**
//  * Convert UTC time back to PST time (date remains unchanged)
//  * @param dateString Date in YYYY-MM-DD format (kept as-is, not converted)
//  * @param utcTimeString Time in HH:MM format (UTC)
//  * @returns Object with original date and PST time (HH:MM)
//  */
// export function convertUTCTimeToPST(
//   dateString: string,
//   utcTimeString: string,
// ): { date: string; pstTime: string } {
//   // Parse the date and UTC time
//   const [year, month, day] = dateString.split("-").map(Number);
//   const [hours, minutes] = utcTimeString.split(":").map(Number);

//   // Create a UTC Date object
//   const utcDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));

//   // Convert to PST
//   const pstString = utcDate.toLocaleString("en-US", {
//     timeZone: "America/Los_Angeles",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });

//   // Parse the PST string: "MM/DD/YYYY, HH:MM:SS"
//   const [, timePart] = pstString.split(", ");
//   const [pstHour, pstMinute] = timePart.split(":").map(Number);

//   return {
//     date: dateString, // Keep the original date unchanged
//     pstTime: `${String(pstHour).padStart(2, "0")}:${String(pstMinute).padStart(2, "0")}`,
//   };
// }
