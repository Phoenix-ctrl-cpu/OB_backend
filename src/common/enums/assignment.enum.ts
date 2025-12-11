/**
 * Assignment Status Enum
 * Defines the different statuses an assignment can have
 */
export enum AssignmentStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
}

/**
 * Helper function to get all AssignmentStatus values
 */
export const getAssignmentStatusValues = (): string[] => {
  return Object.values(AssignmentStatus);
};
