export const CREATE_USER_DETAILS_API_OPERATION = {
  summary: "Create user details",
  description:
    "Creates detailed information for a user including personal, address, and academic information.",
};

export const CREATE_USER_DETAILS_SUCCESS_RESPONSE = {
  description: "User details created successfully",
  schema: {
    example: {
      id: "uuid-here",
      userId: "user-uuid-here",
      gender: "male",
      dateOfBirth: "1990-01-15",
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
      grade: "12th Grade",
      hourlyRate: 50.0,
      notes: "Student notes here",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
      createdBy: "creator-uuid-here",
      updatedBy: null,
    },
  },
};

export const UPDATE_USER_DETAILS_API_OPERATION = {
  summary: "Update user details",
  description: "Updates user details by ID.",
};

export const UPDATE_USER_DETAILS_SUCCESS_RESPONSE = {
  description: "User details updated successfully",
  schema: {
    example: {
      id: "uuid-here",
      userId: "user-uuid-here",
      gender: "female",
      dateOfBirth: "1990-01-15",
      secondaryEmail: "updated@example.com",
      mobilePhone: "+1234567890",
      homePhone: "+1234567891",
      workPhone: "+1234567892",
      street: "456 Updated St",
      city: "Boston",
      state: "MA",
      zip: "02101",
      highSchool: "Updated High School",
      undergradUniversity: "MIT",
      major: "Updated Major",
      minor: "Updated Minor",
      school: "Updated School",
      grade: "Updated Grade",
      hourlyRate: 75.0,
      notes: "Updated student notes",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-02T00:00:00.000Z",
      createdBy: "creator-uuid-here",
      updatedBy: "updater-uuid-here",
    },
  },
};

export const DELETE_USER_DETAILS_API_OPERATION = {
  summary: "Delete user details",
  description: "Deletes user details by ID.",
};

export const DELETE_USER_DETAILS_SUCCESS_RESPONSE = {
  description: "User details deleted successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_USER_DETAILS_API_OPERATION = {
  summary: "Get all user details",
  description: "Returns a list of all user details.",
};

export const GET_ALL_USER_DETAILS_SUCCESS_RESPONSE = {
  description: "List of user details",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_ID_API_OPERATION = {
  summary: "Get user details by ID",
  description: "Returns user details by their ID.",
};

export const GET_USER_DETAILS_BY_ID_SUCCESS_RESPONSE = {
  description: "User details",
  schema: { $ref: "#/components/schemas/UserDetailsResponseDto" },
};

export const GET_USER_DETAILS_BY_USER_ID_API_OPERATION = {
  summary: "Get user details by user ID",
  description: "Returns user details by user ID.",
};

export const GET_USER_DETAILS_BY_USER_ID_SUCCESS_RESPONSE = {
  description: "User details for the specified user",
  schema: { $ref: "#/components/schemas/UserDetailsResponseDto" },
};

export const UPDATE_USER_DETAILS_BY_USER_ID_API_OPERATION = {
  summary: "Update user details by user ID",
  description: "Updates user details by user ID.",
};

export const UPDATE_USER_DETAILS_BY_USER_ID_SUCCESS_RESPONSE = {
  description: "User details updated successfully",
  schema: { $ref: "#/components/schemas/UserDetailsResponseDto" },
};

export const DELETE_USER_DETAILS_BY_USER_ID_API_OPERATION = {
  summary: "Delete user details by user ID",
  description: "Deletes user details by user ID.",
};

export const DELETE_USER_DETAILS_BY_USER_ID_SUCCESS_RESPONSE = {
  description: "User details deleted successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_USER_DETAILS_BY_GENDER_API_OPERATION = {
  summary: "Get user details by gender",
  description: "Returns user details filtered by gender.",
};

export const GET_USER_DETAILS_BY_GENDER_SUCCESS_RESPONSE = {
  description: "List of user details filtered by gender",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_CITY_API_OPERATION = {
  summary: "Get user details by city",
  description: "Returns user details filtered by city.",
};

export const GET_USER_DETAILS_BY_CITY_SUCCESS_RESPONSE = {
  description: "List of user details filtered by city",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_STATE_API_OPERATION = {
  summary: "Get user details by state",
  description: "Returns user details filtered by state.",
};

export const GET_USER_DETAILS_BY_STATE_SUCCESS_RESPONSE = {
  description: "List of user details filtered by state",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_SCHOOL_API_OPERATION = {
  summary: "Get user details by school",
  description: "Returns user details filtered by school.",
};

export const GET_USER_DETAILS_BY_SCHOOL_SUCCESS_RESPONSE = {
  description: "List of user details filtered by school",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_MAJOR_API_OPERATION = {
  summary: "Get user details by major",
  description: "Returns user details filtered by major.",
};

export const GET_USER_DETAILS_BY_MAJOR_SUCCESS_RESPONSE = {
  description: "List of user details filtered by major",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_HOURLY_RATE_RANGE_API_OPERATION = {
  summary: "Get user details by hourly rate range",
  description: "Returns user details filtered by hourly rate range.",
};

export const GET_USER_DETAILS_BY_HOURLY_RATE_RANGE_SUCCESS_RESPONSE = {
  description: "List of user details filtered by hourly rate range",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_GRADE_API_OPERATION = {
  summary: "Get user details by grade",
  description: "Returns user details filtered by grade.",
};

export const GET_USER_DETAILS_BY_GRADE_SUCCESS_RESPONSE = {
  description: "List of user details filtered by grade",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_UNIVERSITY_API_OPERATION = {
  summary: "Get user details by university",
  description: "Returns user details filtered by university.",
};

export const GET_USER_DETAILS_BY_UNIVERSITY_SUCCESS_RESPONSE = {
  description: "List of user details filtered by university",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_USER_DETAILS_BY_HIGH_SCHOOL_API_OPERATION = {
  summary: "Get user details by high school",
  description: "Returns user details filtered by high school.",
};

export const GET_USER_DETAILS_BY_HIGH_SCHOOL_SUCCESS_RESPONSE = {
  description: "List of user details filtered by high school",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_TUTORS_WITH_HOURLY_RATE_API_OPERATION = {
  summary: "Get tutors with hourly rate",
  description:
    "Returns user details for users who have set an hourly rate (tutors).",
};

export const GET_TUTORS_WITH_HOURLY_RATE_SUCCESS_RESPONSE = {
  description: "List of tutors with hourly rates",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};

export const GET_STUDENTS_WITH_ACADEMIC_INFO_API_OPERATION = {
  summary: "Get students with academic info",
  description:
    "Returns user details for users who have academic information (students).",
};

export const GET_STUDENTS_WITH_ACADEMIC_INFO_SUCCESS_RESPONSE = {
  description: "List of students with academic information",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/UserDetailsResponseDto" },
  },
};
