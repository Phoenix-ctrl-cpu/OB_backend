/**
 * Utility function to get end date string based on start date and duration
 * @param startDate start date in HH:MM format
 * @param duration duration in minutes
 * @returns end date in HH:MM format
 */
export const getEndDateString = (startDate: string, duration: number) => {
  const [startHours, startMinutes] = startDate.split(":").map(Number);
  const totalStartMinutes = startHours * 60 + startMinutes;
  const totalEndMinutes = totalStartMinutes + duration;
  const endHours = Math.floor(totalEndMinutes / 60);
  const endMinutes = totalEndMinutes % 60;
  return `${endHours.toString().padStart(2, "0")}:${endMinutes.toString().padStart(2, "0")}`;
};

/**
 * Utility function to calculate session payment based on duration and tutor rate
 * @param duration duration in minutes
 * @param tutorRate tutor rate in dollars per hour
 * @returns payment in dollars
 */
export const calculateSessionPayment = (
  duration: number,
  tutorRate: number,
) => {
  const hours = duration / 60;
  return Math.round(hours * tutorRate * 100) / 100;
};
