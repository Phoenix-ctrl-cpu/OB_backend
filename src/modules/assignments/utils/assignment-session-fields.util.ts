import { UserType } from "@common/enums/user.enums";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";

/**
 * Type definitions for role-specific field configurations
 */
type FieldConfig = {
  // Basic session fields
  id: boolean;
  assignmentId: boolean;
  tutorId: boolean;
  date: boolean;
  startTime: boolean;
  endTime: boolean;
  duration: boolean;
  clientPayment: boolean;
  tutorPayment: boolean;
  pId: boolean;
  status: boolean;
  notes: boolean;
  isDeleted: boolean;
  createdAt: boolean;
  updatedAt: boolean;
  createdBy: boolean;
  updatedBy: boolean;

  // Relations
  assignment: boolean;
  tutor: boolean;
  createdByUser: boolean;
  updatedByUser: boolean;
};

/**
 * Role-specific field visibility configuration
 * Defines which fields are visible to each user role
 */
const ROLE_FIELD_CONFIG: Record<UserType, Partial<FieldConfig>> = {
  [UserType.ADMIN]: {
    // Admin can see all fields
    id: true,
    assignmentId: true,
    tutorId: true,
    date: true,
    startTime: true,
    endTime: true,
    duration: true,
    clientPayment: true,
    tutorPayment: true,
    pId: true,
    status: true,
    notes: true,
    isDeleted: true,
    createdAt: true,
    updatedAt: true,
    createdBy: true,
    updatedBy: true,
    assignment: true,
    tutor: true,
    createdByUser: true,
    updatedByUser: true,
  },
  [UserType.READER]: {
    // Reader can see most fields including both payment details
    id: true,
    assignmentId: true,
    tutorId: true,
    date: true,
    startTime: true,
    endTime: true,
    duration: true,
    clientPayment: false,
    tutorPayment: false,
    pId: true,
    status: true,
    notes: true,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    assignment: true,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
  },
  [UserType.CONNECT]: {
    // Connect can see operational fields and both payment info
    id: true,
    assignmentId: true,
    tutorId: true,
    date: true,
    startTime: true,
    endTime: true,
    duration: true,
    clientPayment: false,
    tutorPayment: true,
    pId: true,
    status: true,
    notes: true,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    assignment: true,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
  },
  [UserType.TUTOR]: {
    // Tutor can see their own payment but not client payment
    id: true,
    assignmentId: true,
    tutorId: false, // Tutor doesn't need to see this explicitly
    date: true,
    startTime: true,
    endTime: true,
    duration: true,
    clientPayment: false, // Tutors shouldn't see what client pays
    tutorPayment: true, // Tutors can see what they earn
    status: true,
    pId: true,
    notes: true,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    assignment: true,
    tutor: false,
    createdByUser: false,
    updatedByUser: false,
  },
  [UserType.BILLING]: {
    // Billing can see all financial fields including both payments
    id: true,
    assignmentId: true,
    tutorId: true,
    date: true,
    startTime: true,
    endTime: true,
    duration: true,
    clientPayment: true, // Billing needs to see client payment
    tutorPayment: true, // Billing needs to see tutor payment
    pId: true,
    status: true,
    notes: true,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    assignment: true,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
  },
};

/**
 * Filters an assignment session object to only include role-specific fields
 * @param session - The assignment session object to filter
 * @param role - The user role determining which fields to include
 * @returns Filtered assignment session object with only visible fields
 */
export function filterAssignmentSessionByRole(
  session: AssignmentSession,
  role: UserType,
): Partial<AssignmentSession> {
  const fieldConfig = ROLE_FIELD_CONFIG[role];
  const filteredSession: Partial<AssignmentSession> = {};

  // Iterate through field config and only include allowed fields
  for (const [field, isAllowed] of Object.entries(fieldConfig)) {
    if (isAllowed && session[field] !== undefined) {
      filteredSession[field] = session[
        field
      ] as (typeof filteredSession)[keyof typeof filteredSession];
    }
  }

  return filteredSession;
}

/**
 * Filters a list of assignment sessions to only include role-specific fields
 * @param sessions - Array of assignment sessions to filter
 * @param role - The user role determining which fields to include
 * @returns Array of filtered assignment session objects
 */
export function filterAssignmentSessionsListByRole(
  sessions: AssignmentSession[],
  role: UserType,
): Partial<AssignmentSession>[] {
  return sessions.map((session) =>
    filterAssignmentSessionByRole(session, role),
  );
}

/**
 * Gets the field configuration for a specific role
 * Useful for documentation or frontend field validation
 * @param role - The user role
 * @returns Field configuration object for the role
 */
export function getFieldConfigForRole(role: UserType): Partial<FieldConfig> {
  return ROLE_FIELD_CONFIG[role];
}

/**
 * Checks if a specific field is visible to a role
 * @param field - The field name to check
 * @param role - The user role
 * @returns True if the field is visible, false otherwise
 */
export function isFieldVisibleToRole(
  field: keyof FieldConfig,
  role: UserType,
): boolean {
  return ROLE_FIELD_CONFIG[role][field] === true;
}
