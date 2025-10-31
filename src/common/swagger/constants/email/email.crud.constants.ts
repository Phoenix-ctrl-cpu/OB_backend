export const CREATE_EMAIL_API_OPERATION = {
  summary: "Create a new email",
  description: "Creates a new email record in the system.",
};

export const CREATE_EMAIL_SUCCESS_RESPONSE = {
  description: "Email created successfully",
  schema: {
    example: {
      id: "123e4567-e89b-12d3-a456-426614174000",
      recipients: "user1@example.com,user2@example.com",
      subject: "Welcome to our platform",
      body: "Thank you for joining our platform. We are excited to have you on board!",
      source: "system",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
      createdBy: "123e4567-e89b-12d3-a456-426614174000",
      updatedBy: null,
    },
  },
};

export const UPDATE_EMAIL_API_OPERATION = {
  summary: "Update an existing email",
  description: "Updates email details by ID.",
};

export const UPDATE_EMAIL_SUCCESS_RESPONSE = {
  description: "Email updated successfully",
  schema: {
    example: {
      id: "123e4567-e89b-12d3-a456-426614174000",
      recipients: "user1@example.com,user2@example.com",
      subject: "Welcome to our platform",
      body: "Thank you for joining our platform. We are excited to have you on board!",
      source: "system",
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
      createdBy: "123e4567-e89b-12d3-a456-426614174000",
      updatedBy: "123e4567-e89b-12d3-a456-426614174000",
    },
  },
};

export const DELETE_EMAIL_API_OPERATION = {
  summary: "Delete an email",
  description: "Deletes an email by ID.",
};

export const DELETE_EMAIL_SUCCESS_RESPONSE = {
  description: "Email deleted successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_EMAILS_API_OPERATION = {
  summary: "Get all emails",
  description:
    "Returns a paginated list of all emails with optional search functionality.",
};

export const GET_ALL_EMAILS_SUCCESS_RESPONSE = {
  description: "Paginated list of emails",
  schema: {
    example: {
      data: [
        {
          id: "uuid-here",
          recipients: "user1@example.com,user2@example.com",
          subject: "Welcome to our platform",
          body: "Thank you for joining our platform. We are excited to have you on board!",
          source: "system",
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-01T00:00:00.000Z",
          createdBy: "creator-uuid-here",
          updatedBy: "updater-uuid-here",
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
};

export const GET_EMAIL_BY_ID_API_OPERATION = {
  summary: "Get email by ID",
  description: "Returns an email by its ID.",
};

export const GET_EMAIL_BY_ID_SUCCESS_RESPONSE = {
  description: "Email details",
  schema: { $ref: "#/components/schemas/CreateEmailDto" },
};

// Having Trouble Form operations
export const SUBMIT_HAVING_TROUBLE_FORM_API_OPERATION = {
  summary: "Submit having trouble form",
  description:
    "Submits a 'having trouble' form that sends an email to connect@cardinaleducation.com and stores the content in the email table. Requires only API secret key validation.",
};

export const SUBMIT_HAVING_TROUBLE_FORM_SUCCESS_RESPONSE = {
  description: "Having trouble form submitted successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      recipients: "connect@cardinaleducation.com",
      subject: "Having Trouble Form Submission - Login Issue",
      createdAt: "2025-01-15T10:00:00.000Z",
      source: "having-trouble-form",
    },
  },
};
