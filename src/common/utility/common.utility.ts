/**
 * Utility function to get end date string based on start date and duration
 * @param startDate start date in HH:MM format
 * @param duration duration in minutes
 * @returns end date in HH:MM format
 */
export const getEndDateString = (
  startDate: string | null | undefined,
  duration: number,
): string => {
  if (!startDate) {
    return "00:00"; // Default fallback
  }

  const timeParts = startDate.split(":");
  if (timeParts.length !== 2) {
    return "00:00"; // Default fallback for invalid format
  }

  const [startHours, startMinutes] = timeParts.map(Number);

  if (Number.isNaN(startHours) || Number.isNaN(startMinutes)) {
    return "00:00"; // Default fallback for invalid numbers
  }

  const totalStartMinutes = startHours * 60 + startMinutes;
  const totalEndMinutes = totalStartMinutes + duration;
  const endHours = Math.floor(totalEndMinutes / 60) % 24;
  const endMinutes = totalEndMinutes % 60;
  return `${endHours.toString().padStart(2, "0")}:${endMinutes.toString().padStart(2, "0")}`;
};

/**
 * Utility function to calculate session payment based on duration and rate
 * @param duration duration in minutes
 * @param rate rate in dollars per hour
 * @returns payment in dollars (rounded to 2 decimal places)
 */
export const calculateSessionPayment = (
  duration: number,
  rate: number,
): number => {
  const hours = duration / 60;
  return Math.round(hours * rate * 100) / 100;
};

/**
 * Utility function to calculate client payment based on duration and client rate
 * @param duration duration in minutes
 * @param clientRate client rate in dollars per hour
 * @returns client payment in dollars (rounded to 2 decimal places)
 */
export const calculateClientPayment = (
  duration: number,
  clientRate: number,
): number => {
  const hours = duration / 60;
  return Math.round(hours * clientRate * 100) / 100;
};

/**
 * Utility function to calculate tutor payment based on duration and tutor rate
 * @param duration duration in minutes
 * @param tutorRate tutor rate in dollars per hour
 * @returns tutor payment in dollars (rounded to 2 decimal places)
 */
export const calculateTutorPayment = (
  duration: number,
  tutorRate: number,
): number => {
  const hours = duration / 60;
  return Math.round(hours * tutorRate * 100) / 100;
};

/**
 * Utility function to get current date and time components in PST timezone
 * @returns Object with year, month, day, hour, minute, second in PST
 */
export const getCurrentPSTComponents = (): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} => {
  const now = new Date();

  // Use a more reliable method to get PST time components
  // Format the date in PST timezone as ISO-like string, then parse it
  const pstString = now.toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  // Parse the formatted string: "MM/DD/YYYY, HH:MM:SS"
  const [datePart, timePart] = pstString.split(", ");
  const [month, day, year] = datePart.split("/").map(Number);
  const [hour, minute, second] = timePart.split(":").map(Number);

  // Validate and fix hour (should be 0-23)
  let validHour = hour;
  if (validHour === 24) {
    validHour = 0;
  }
  if (validHour < 0 || validHour > 23) {
    console.warn(`Invalid hour value from PST: ${hour}, defaulting to 0`);
    validHour = 0;
  }

  return {
    year,
    month,
    day,
    hour: validHour,
    minute,
    second,
  };
};

/**
 * Utility function to compare date/time in PST timezone
 * Converts both the input and current time to PST for accurate comparison
 * @param dateString Date string in YYYY-MM-DD format
 * @param timeString Time string in HH:MM format (optional, defaults to 00:00)
 * @returns true if the input date/time is not in the future (in PST), false otherwise
 */
export const isNotFutureInPST = (
  dateString: string,
  timeString: string = "00:00",
): boolean => {
  // Validate inputs
  if (!dateString || !timeString) {
    return false; // If invalid inputs, consider it as future (safer default)
  }

  // Parse input date and time
  const [inputYear, inputMonth, inputDay] = dateString.split("-").map(Number);
  const [inputHour, inputMinute] = timeString.split(":").map(Number);

  // Validate parsed values
  if (
    Number.isNaN(inputYear) ||
    Number.isNaN(inputMonth) ||
    Number.isNaN(inputDay) ||
    Number.isNaN(inputHour) ||
    Number.isNaN(inputMinute)
  ) {
    return false; // If parsing fails, consider it as future (safer default)
  }

  // Get current PST components
  const currentPST = getCurrentPSTComponents();

  // Compare dates first (year, month, day)
  if (inputYear < currentPST.year) return true;
  if (inputYear > currentPST.year) return false;
  if (inputMonth < currentPST.month) return true;
  if (inputMonth > currentPST.month) return false;
  if (inputDay < currentPST.day) return true;
  if (inputDay > currentPST.day) return false;

  // Same date, compare times
  const inputMinutes = inputHour * 60 + inputMinute;
  const currentMinutes = currentPST.hour * 60 + currentPST.minute;

  return inputMinutes <= currentMinutes;
};
