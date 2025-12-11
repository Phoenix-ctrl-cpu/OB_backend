export const ASSIGN_PARENT_TO_STUDENT_API_OPERATION = {
  summary: "Assign Parents to Student",
  description:
    "Creates relationships between a student and one or more parents",
};

export const ASSIGN_PARENT_TO_STUDENT_SUCCESS_RESPONSE = {
  description: "Parent(s) successfully assigned to student",
};

export const ASSIGN_PARENT_TO_STUDENT_V1_API_OPERATION = {
  summary: "Assign Parents to Student (V1 - Replace existing)",
  description:
    "Deletes all existing student-parent associations and creates new ones with the provided parent IDs",
};

export const ASSIGN_PARENT_TO_STUDENT_V1_SUCCESS_RESPONSE = {
  description:
    "Parents successfully assigned to student (existing associations replaced)",
};

export const ASSIGN_SINGLE_PARENT_TO_STUDENT_API_OPERATION = {
  summary: "Assign Single Parent to Student",
  description:
    "Assigns a single parent to a student. Does not replace existing parent associations, only adds the new one.",
};

export const ASSIGN_SINGLE_PARENT_TO_STUDENT_SUCCESS_RESPONSE = {
  description: "Parent successfully assigned to student",
};

export const REMOVE_PARENT_FROM_STUDENT_API_OPERATION = {
  summary: "Remove Parent from Student",
  description: "Removes the relationship between a student and a parent",
};

export const REMOVE_PARENT_FROM_STUDENT_SUCCESS_RESPONSE = {
  description: "Parent successfully removed from student",
};

export const GET_PARENTS_BY_STUDENT_API_OPERATION = {
  summary: "Get Parents by Student",
  description: "Retrieves all parents associated with a specific student",
};

export const GET_PARENTS_BY_STUDENT_SUCCESS_RESPONSE = {
  description: "Parents successfully retrieved for the student",
};

export const GET_STUDENTS_BY_PARENT_API_OPERATION = {
  summary: "Get Students by Parent",
  description: "Retrieves all students associated with a specific parent",
};

export const GET_STUDENTS_BY_PARENT_SUCCESS_RESPONSE = {
  description: "Students successfully retrieved for the parent",
};

export const GET_ALL_STUDENT_PARENT_RELATIONSHIPS_API_OPERATION = {
  summary: "Get All Student-Parent Relationships",
  description: "Retrieves all student-parent relationships with pagination",
};

export const GET_ALL_STUDENT_PARENT_RELATIONSHIPS_SUCCESS_RESPONSE = {
  description: "All student-parent relationships successfully retrieved",
};

export const GET_STUDENTS_WITH_PARENTS_API_OPERATION = {
  summary: "Get Students with Parents",
  description:
    "Retrieves a paginated list of students with their associated parents",
};

export const GET_STUDENTS_WITH_PARENTS_SUCCESS_RESPONSE = {
  description: "Students with their parents successfully retrieved",
};
