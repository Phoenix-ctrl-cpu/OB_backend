import { UserType } from "@common/enums/user.enums";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { AssignmentResponseDto } from "../dto/assignment.dto";

/**
 * Type definitions for role-specific field configurations
 */
type AssignmentFieldConfig = {
  // Basic assignment fields
  id: boolean;
  pId: boolean;
  title: boolean;
  description: boolean;
  tutorId: boolean;
  status: boolean;
  clientRate: boolean;
  tutorRate: boolean;
  isDeleted: boolean;
  createdAt: boolean;
  updatedAt: boolean;
  createdBy: boolean;
  updatedBy: boolean;

  // Relations
  tutor: boolean;
  createdByUser: boolean;
  updatedByUser: boolean;
  subjects: boolean;
  students: boolean;
};

/**
 * Role-specific field visibility configuration for assignments
 * Defines which fields are visible to each user role
 */
const ASSIGNMENT_ROLE_FIELD_CONFIG: Record<
  UserType,
  Partial<AssignmentFieldConfig>
> = {
  [UserType.ADMIN]: {
    // Admin can see all fields
    id: true,
    pId: true,
    title: true,
    description: true,
    tutorId: true,
    status: true,
    clientRate: true,
    tutorRate: true,
    isDeleted: true,
    createdAt: true,
    updatedAt: true,
    createdBy: true,
    updatedBy: true,
    tutor: true,
    createdByUser: true,
    updatedByUser: true,
    subjects: true,
    students: true,
  },
  [UserType.READER]: {
    // Reader can see most fields but not payment details
    id: true,
    pId: true,
    title: true,
    description: true,
    tutorId: true,
    status: true,
    clientRate: false,
    tutorRate: false,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
    subjects: true,
    students: true,
  },
  [UserType.CONNECT]: {
    // Connect can see operational fields and tutor rate
    id: true,
    pId: true,
    title: true,
    description: true,
    tutorId: true,
    status: true,
    clientRate: true,
    tutorRate: true,
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
    subjects: true,
    students: true,
  },
  [UserType.TUTOR]: {
    // Tutor can see their own rate but not client rate
    id: true,
    pId: true,
    title: true,
    description: true,
    tutorId: false, // Tutor doesn't need to see this explicitly
    status: true,
    clientRate: false, // Tutors shouldn't see what client pays
    tutorRate: true, // Tutors can see what they earn
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    tutor: false,
    createdByUser: false,
    updatedByUser: false,
    subjects: true,
    students: true,
  },
  [UserType.BILLING]: {
    // Billing can see all financial fields including both rates
    id: true,
    pId: true,
    title: true,
    description: true,
    tutorId: true,
    status: true,
    clientRate: true, // Billing needs to see client rate
    tutorRate: true, // Billing needs to see tutor rate
    isDeleted: false,
    createdAt: true,
    updatedAt: true,
    createdBy: false,
    updatedBy: false,
    tutor: true,
    createdByUser: false,
    updatedByUser: false,
    subjects: true,
    students: true,
  },
};

/**
 * Filters an assignment object to only include role-specific fields
 * @param assignment - The assignment object to filter
 * @param role - The user role determining which fields to include
 * @returns Filtered assignment object with only visible fields
 */
export function filterAssignmentByRole(
  assignment: Assignment | AssignmentResponseDto,
  role: UserType,
): Partial<Assignment> | Partial<AssignmentResponseDto> {
  const fieldConfig = ASSIGNMENT_ROLE_FIELD_CONFIG[role];
  const filteredAssignment:
    | Partial<Assignment>
    | Partial<AssignmentResponseDto> = {};

  // Iterate through field config and only include allowed fields
  for (const [field, isAllowed] of Object.entries(fieldConfig)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    if (isAllowed === true && Object.hasOwn(assignment, field)) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
      filteredAssignment[field] = (assignment as Record<string, any>)[
        field
      ] as (typeof filteredAssignment)[keyof typeof filteredAssignment];
    }
  }

  return filteredAssignment;
}

/**
 * Filters a list of assignments to only include role-specific fields
 * @param assignments - Array of assignments to filter
 * @param role - The user role determining which fields to include
 * @returns Array of filtered assignment objects
 */
export function filterAssignmentsListByRole(
  assignments: (Assignment | AssignmentResponseDto)[],
  role: UserType,
): (Partial<Assignment> | Partial<AssignmentResponseDto>)[] {
  return assignments.map((assignment) =>
    filterAssignmentByRole(assignment, role),
  );
}

/**
 * Gets the field configuration for a specific role
 * Useful for documentation or frontend field validation
 * @param role - The user role
 * @returns Field configuration object for the role
 */
export function getAssignmentFieldConfigForRole(
  role: UserType,
): Partial<AssignmentFieldConfig> {
  return ASSIGNMENT_ROLE_FIELD_CONFIG[role];
}

/**
 * Checks if a specific field is visible to a role
 * @param field - The field name to check
 * @param role - The user role
 * @returns True if the field is visible, false otherwise
 */
export function isAssignmentFieldVisibleToRole(
  field: keyof AssignmentFieldConfig,
  role: UserType,
): boolean {
  return ASSIGNMENT_ROLE_FIELD_CONFIG[role][field] === true;
}
