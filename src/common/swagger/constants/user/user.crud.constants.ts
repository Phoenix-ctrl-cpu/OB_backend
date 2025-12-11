import {
  USER_CREATED_SUCCESSFULLY,
  USER_UPDATED_SUCCESSFULLY,
  USER_DELETED_SUCCESSFULLY,
  PASSWORD_RESET_SUCCESSFULLY,
  PASSWORD_UPDATED_SUCCESSFULLY,
  PASSWORD_RESET_EMAIL_SENT,
  USER_ACTIVATED_SUCCESSFULLY,
} from "@message/error.messages";

export const CREATE_USER_API_OPERATION = {
  summary: "Create a new user",
  description: "Creates a new user in the system.",
};

export const CREATE_USER_SUCCESS_RESPONSE = {
  description: USER_CREATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "user@example.com",
      firstName: "John",
      lastName: "Doe",
      type: "student",
      status: "active",
      signInCount: 0,
      currentSignInAt: null,
      lastSignInAt: null,
      currentSignInIp: null,
      lastSignInIp: null,
      isDeleted: false,
      createdBy: null,
      updatedBy: null,
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    },
  },
};

export const UPDATE_USER_API_OPERATION = {
  summary: "Update an existing user",
  description: "Updates user details by ID.",
};

export const UPDATE_USER_SUCCESS_RESPONSE = {
  description: USER_UPDATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "user@example.com",
      firstName: "John",
      lastName: "Doe",
      type: "student",
      status: "active",
      signInCount: 5,
      currentSignInAt: "2024-01-01T12:00:00.000Z",
      lastSignInAt: "2024-01-01T10:00:00.000Z",
      currentSignInIp: "192.168.1.1",
      lastSignInIp: "192.168.1.1",
      isDeleted: false,
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T12:00:00.000Z",
    },
  },
};

export const DELETE_USER_API_OPERATION = {
  summary: "Delete a user",
  description: "Deletes a user by ID.",
};

export const DELETE_USER_SUCCESS_RESPONSE = {
  description: USER_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};

export const LOGIN_USER_API_OPERATION = {
  summary: "Login user and get JWT token",
  description: "Authenticates user and returns JWT token.",
};

export const LOGIN_USER_SUCCESS_RESPONSE = {
  description: "Login successful, returns JWT token",
  schema: {
    example: { accessToken: "jwt_token_here" },
  },
};

export const GET_ALL_USERS_API_OPERATION = {
  summary: "Get all users with pagination, search, and advanced filtering",
  description:
    "Returns a paginated list of users with optional search across firstName, lastName, and email. Supports filtering by user type, status, and date range. All filters are optional and can be combined. Access is restricted based on user role: MASTER (all users), CONNECT (all except MASTER), TUTOR/PARENT/STUDENT (all except MASTER and CONNECT). Admin users are excluded from results for security reasons.",
};

export const GET_ALL_USERS_SUCCESS_RESPONSE = {
  description: "Paginated list of users",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          email: "user@example.com",
          firstName: "John",
          lastName: "Doe",
          type: "student",
          status: "active",
          currentSignInAt: "2024-01-17T10:30:00.000Z",
          lastSignInAt: "2024-01-16T15:45:00.000Z",
          currentSignInIp: "192.168.1.100",
          lastSignInIp: "192.168.1.99",
          isDeleted: false,
          createdBy: null,
          updatedBy: null,
          resetToken: null,
          resetTokenExpiry: null,
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-17T10:30:00.000Z",
        },
      ],
      page: 1,
      limit: 10,
      total: 100,
      totalPages: 10,
      hasNext: true,
      hasPrev: false,
    },
  },
};

export const GET_USER_BY_ID_API_OPERATION = {
  summary: "Get user by ID",
  description: "Returns a user by their ID.",
};

export const GET_USER_BY_ID_SUCCESS_RESPONSE = {
  description: "User details",
  schema: { $ref: "#/components/schemas/UserResponseDto" },
};

export const RESET_PASSWORD_API_OPERATION = {
  summary: "Reset current user password",
  description:
    "Resets current user password by providing old and new password.",
};

export const RESET_PASSWORD_SUCCESS_RESPONSE = {
  description: PASSWORD_RESET_SUCCESSFULLY,
  schema: {
    example: { success: true, message: PASSWORD_RESET_SUCCESSFULLY },
  },
};

export const FORGOT_PASSWORD_API_OPERATION = {
  summary: "Request password reset",
  description: "Send password reset link to user's email",
};

export const FORGOT_PASSWORD_SUCCESS_RESPONSE = {
  description: PASSWORD_RESET_EMAIL_SENT,
  schema: {
    example: {
      success: true,
      message: PASSWORD_RESET_EMAIL_SENT,
    },
  },
};

export const UPDATE_PASSWORD_API_OPERATION = {
  summary: "Update password using reset token",
  description:
    "Update user password using the reset token from forgot password flow",
};

export const UPDATE_PASSWORD_SUCCESS_RESPONSE = {
  description: PASSWORD_UPDATED_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: PASSWORD_UPDATED_SUCCESSFULLY,
    },
  },
};

export const UPDATE_USER_STATUS_API_OPERATION = {
  summary: "Update user status",
  description: "Activate or deactivate user account",
};

export const UPDATE_USER_STATUS_SUCCESS_RESPONSE = {
  description: USER_ACTIVATED_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: USER_ACTIVATED_SUCCESSFULLY,
      user: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        email: "user@example.com",
        firstName: "John",
        lastName: "Doe",
        type: "student",
        status: "active",
        signInCount: 5,
        currentSignInAt: "2024-01-01T12:00:00.000Z",
        lastSignInAt: "2024-01-01T10:00:00.000Z",
        currentSignInIp: "192.168.1.1",
        lastSignInIp: "192.168.1.1",
        isDeleted: false,
        createdBy: "550e8400-e29b-41d4-a716-446655440001",
        updatedBy: "550e8400-e29b-41d4-a716-446655440001",
        resetToken: null,
        resetTokenExpiry: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T12:00:00.000Z",
      },
    },
  },
};

export const CREATE_USER_WITH_DETAILS_API_OPERATION = {
  summary: "Create a new user with details",
  description:
    "Creates a new user along with their detailed information in a single request.",
};

export const CREATE_USER_WITH_DETAILS_SUCCESS_RESPONSE = {
  description: "User and user details created successfully",
  schema: {
    example: {
      user: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        email: "user@example.com",
        firstName: "John",
        lastName: "Doe",
        type: "student",
        status: "active",
        signInCount: 0,
        currentSignInAt: null,
        lastSignInAt: null,
        currentSignInIp: null,
        lastSignInIp: null,
        isDeleted: false,
        createdBy: null,
        updatedBy: null,
        resetToken: null,
        resetTokenExpiry: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
      },
      userDetails: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        userId: "550e8400-e29b-41d4-a716-446655440000",
        gender: "male",
        dateOfBirth: "1990-01-15T00:00:00.000Z",
        secondaryEmail: "secondary@example.com",
        mobilePhone: "+1234567890",
        homePhone: "+1234567891",
        workPhone: "+1234567892",
        street: "123 Main St",
        city: "New York",
        state: "NY",
        zip: "10001",
        highSchool: "Lincoln High School",
        undergradUniversity: "Harvard University",
        major: "Computer Science",
        minor: "Mathematics",
        school: "MIT",
        grade: 12,
        hourlyRate: 50,
        notes: "Student notes here",
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        createdBy: null,
        updatedBy: null,
      },
    },
  },
};

export const ADMIN_RESET_PASSWORD_API_OPERATION = {
  summary: "Admin reset user password",
  description:
    "Allows admin to reset any user's password without requiring the old password",
} as const;

export const ADMIN_RESET_PASSWORD_SUCCESS_RESPONSE = {
  description: PASSWORD_RESET_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: PASSWORD_RESET_SUCCESSFULLY,
    },
  },
} as const;

export const LOGOUT_API_OPERATION = {
  summary: "Logout user",
  description:
    "Logs out the current user and clears login tracking information. Works with both valid and invalid/expired JWT tokens. If JWT is invalid, provide userId in request body.",
};

export const LOGOUT_SUCCESS_RESPONSE = {
  description: "User logged out successfully",
  schema: {
    example: {
      success: true,
      message: "Successfully logged out from current device",
    },
  },
} as const;

export const GET_ALL_TUTORS_API_OPERATION = {
  summary: "Get all tutors with user details, pagination and search",
  description:
    "Returns a paginated list of tutors with their user details. Supports filtering by status and search across firstName, lastName, and email. All filters are optional.",
};

export const GET_ALL_TUTORS_SUCCESS_RESPONSE = {
  description: "List of tutors with user details retrieved successfully",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          email: "tutor@example.com",
          firstName: "John",
          lastName: "Doe",
          type: "Tutor",
          status: "active",
          currentSignInAt: "2024-01-01T12:00:00.000Z",
          lastSignInAt: "2024-01-01T10:00:00.000Z",
          currentSignInIp: "xxx.xxx.x.x",
          lastSignInIp: "xxx.xxx.x.x",
          isDeleted: false,
          createdBy: "550e8400-e29b-41d4-a716-446655440001",
          updatedBy: "550e8400-e29b-41d4-a716-446655440001",
          resetToken: null,
          resetTokenExpiry: null,
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-01T12:00:00.000Z",
          userDetails: {
            id: "550e8400-e29b-41d4-a716-446655440002",
            gender: "male",
            dateOfBirth: "1990-01-01",
            secondaryEmail: "secondary@example.com",
            mobilePhone: "+1234567890",
            homePhone: "+1234567890",
            workPhone: "+1234567890",
            street: "123 Main St",
            city: "Los Angeles",
            state: "CA",
            zip: "90001",
            highSchool: "Stanford High School",
            undergradUniversity: "Stanford University",
            major: "Computer Science",
            minor: "Mathematics",
            school: "Stanford",
            grade: 12,
            hourlyRate: 50,
            notes: "Experienced tutor in mathematics and science",
          },
        },
      ],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNext: true,
      hasPrev: false,
    },
  },
} as const;

export const GLOBAL_SEARCH_API_OPERATION = {
  summary: "Global search across students, parents, tutors, and assignments",
  description:
    "Search across students, parents, and tutors using a single search term. The search term will be matched against firstName, lastName, and email fields. If the user is a Tutor with 'assignment:list' permission, assignments assigned to the current user will also be included where the associated students or parents match the search query. Admin and Connect users will NOT see assignments. Returns separate arrays for each entity type.",
};

export const GLOBAL_SEARCH_SUCCESS_RESPONSE = {
  description: "Global search results retrieved successfully",
  schema: {
    example: {
      students: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@example.com",
          school: "Lincoln High School",
          grade: 10,
          status: "active",
          mobilePhone: "555-1234",
          homePhone: "555-5678",
        },
      ],
      parents: [
        {
          id: "550e8400-e29b-41d4-a716-446655440001",
          firstName: "Jane",
          lastName: "Doe",
          email: "jane.doe@example.com",
          mobilePhone: "555-1234",
          homePhone: "555-5678",
          workPhone: "555-9012",
        },
      ],
      tutors: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          firstName: "Michael",
          lastName: "Smith",
          email: "michael.smith@example.com",
          type: "tutor",
          status: "active",
        },
      ],
      assignments: [
        {
          id: "550e8400-e29b-41d4-a716-446655440003",
          pId: 1001,
          title: "Math Assignment - Algebra",
          description: "Advanced algebra homework",
          tutorId: "550e8400-e29b-41d4-a716-446655440002",
          status: "active",
          clientRate: 50,
          tutorRate: 40,
        },
      ],
      studentCount: 1,
      parentCount: 1,
      tutorCount: 1,
      assignmentCount: 1,
    },
  },
} as const;
