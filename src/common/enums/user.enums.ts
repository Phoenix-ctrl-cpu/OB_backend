/**
 * User Type/Role Enum
 * Defines the different types of users in the system
 */
export enum UserType {
  ADMIN = "Admin",
  READER = "Reader",
  CONNECT = "Connect",
  TUTOR = "Tutor",
  BILLING = "Billing",
}

/**
 * User Status Enum
 * Defines the different statuses a user can have
 */
export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  PENDING = "pending",
}

/**
 * Gender Enum
 * Defines the different gender options for user details
 */
export enum Gender {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
  PREFER_NOT_TO_SAY = "prefer_not_to_say",
}

/**
 * Helper function to get all UserType values
 */
export const getUserTypeValues = (): string[] => {
  return Object.values(UserType);
};

/**
 * Helper function to get all UserStatus values
 */
export const getUserStatusValues = (): string[] => {
  return Object.values(UserStatus);
};

/**
 * Helper function to get all Gender values
 */
export const getGenderValues = (): string[] => {
  return Object.values(Gender);
};
