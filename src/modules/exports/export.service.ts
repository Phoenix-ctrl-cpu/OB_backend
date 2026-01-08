import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";
import { Student } from "@userEntities/student.entity";
import { ExportSessionsDto, ExportStudentsDto } from "./dto/export.dto";
import {
  convertToCSV,
  convertRowToCSV,
  convertHeadersToCSV,
} from "./utils/csv.util";
import {
  SESSION_CSV_HEADERS,
  STUDENT_CSV_HEADERS,
} from "./constants/export.constants";
import { convertUTCTimeToPST } from "@utility/time.utility";
import { Parent } from "@userEntities/parent.entity";

// Batch size for processing large datasets
const BATCH_SIZE = 1000;

@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(AssignmentSession)
    private readonly assignmentSessionRepository: Repository<AssignmentSession>,
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
  ) {}

  /**
   * Convert 24-hour time format (HH:MM) to 12-hour AM/PM format
   * @param time Time string in HH:MM format (e.g., "13:00")
   * @returns Time string in 12-hour format (e.g., "01:00 PM")
   */
  private convertTo12Hour(time: string): string {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number.parseInt(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12; // Convert 0 to 12 for midnight

    return `${String(hour12).padStart(2, "0")}:${minutes} ${period}`;
  }

  /**
   * Convert date format from YYYY-MM-DD to DD-MM-YYYY
   * @param date Date string in YYYY-MM-DD format, Date object, or null/undefined
   * @returns Date string in DD-MM-YYYY format (e.g., "30-11-2024")
   */
  private formatDate(date: string | Date | null | undefined): string {
    if (!date) return "";

    // Convert Date object to YYYY-MM-DD string if needed
    let dateString: string;
    if (date instanceof Date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      dateString = `${year}-${month}-${day}`;
    } else if (typeof date === "string") {
      dateString = date;
    } else {
      return "";
    }

    // Directly parse YYYY-MM-DD string to avoid timezone issues
    const parts = dateString.split("-");
    if (parts.length !== 3) {
      return dateString; // Return as-is if format is unexpected
    }

    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }

  /**
   * Convert minutes to hours in decimal format
   * @param minutes Duration in minutes (e.g., 15, 30, 45, 60, 120)
   * @returns Duration in hours (e.g., 0.25, 0.5, 0.75, 1, 2)
   */
  private minutesToHours(minutes: number): number {
    if (!minutes || minutes === 0) return 0;
    return minutes / 60;
  }

  /**
   * Build query builder for sessions export with filters applied
   * @param filters Filters for querying sessions
   * @returns Query builder
   */
  private buildSessionsQuery(filters: ExportSessionsDto) {
    const queryBuilder = this.assignmentSessionRepository
      .createQueryBuilder("session")
      .leftJoinAndSelect("session.assignment", "assignment")
      .leftJoinAndSelect("session.tutor", "tutor")
      .leftJoinAndSelect("assignment.students", "assignmentStudents")
      .leftJoinAndSelect("assignmentStudents.student", "student")
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .leftJoinAndSelect("assignment.subjects", "assignmentSubjects")
      .leftJoinAndSelect("assignmentSubjects.subject", "subject")
      .where("session.isDeleted = :isDeleted", { isDeleted: false });

    // Apply filters
    if (filters.tutorId) {
      queryBuilder.andWhere("session.tutorId = :tutorId", {
        tutorId: filters.tutorId,
      });
    }

    // Filter by student ID
    if (filters.studentId) {
      queryBuilder.andWhere("assignmentStudents.studentId = :studentId", {
        studentId: filters.studentId,
      });
    }

    // Filter by parent ID
    if (filters.parentId) {
      queryBuilder.andWhere("studentParents.parentId = :parentId", {
        parentId: filters.parentId,
      });
    }

    // Filter by subject ID
    if (filters.subjectId) {
      queryBuilder.andWhere("assignmentSubjects.subjectId = :subjectId", {
        subjectId: filters.subjectId,
      });
    }

    // Filter by month (MM-YYYY format)
    if (filters.month) {
      const [month, year] = filters.month.split("-");
      const startDate = `${year}-${month}-01`;

      // Calculate last day of the month
      const lastDay = new Date(
        Number.parseInt(year),
        Number.parseInt(month),
        0,
      ).getDate();
      const endDate = `${year}-${month}-${lastDay.toString().padStart(2, "0")}`;

      queryBuilder.andWhere("session.date >= :monthStart", {
        monthStart: startDate,
      });
      queryBuilder.andWhere("session.date <= :monthEnd", {
        monthEnd: endDate,
      });
    }

    // Order by date
    queryBuilder.orderBy("session.date", "DESC");
    // Order studentParents by createdAt to preserve insertion order
    queryBuilder.addOrderBy("studentParents.createdAt", "ASC");

    return queryBuilder;
  }

  private sortParentBySourceId(parents: Parent[]): Parent[] {
    // check if any one of the parents has valid source_id (not null or undefined)
    const hasSourceIdNull = parents.some(
      (p) => p.sourceId === null || p.sourceId === undefined,
    );
    if (hasSourceIdNull) {
      return parents;
    } else {
      return parents.sort((a, b) => (a.sourceId || 0) - (b.sourceId || 0));
    }
  }
  /**
   * Transform session data to CSV row format
   * @param session Session entity
   * @returns CSV row object
   */
  private transformSessionToCSVRow(session: AssignmentSession) {
    // Convert UTC times from database back to PST for display
    // Date is already in PST, only times need conversion
    let pstStartTime: string | undefined;
    let pstEndTime: string | undefined;

    if (session.date && session.startTime) {
      // Get date in YYYY-MM-DD format
      const dateStr =
        session.date instanceof Date
          ? `${session.date.getFullYear()}-${String(session.date.getMonth() + 1).padStart(2, "0")}-${String(session.date.getDate()).padStart(2, "0")}`
          : String(session.date).split("T")[0];

      const { pstTime: convertedStartTime } = convertUTCTimeToPST(
        dateStr,
        session.startTime,
      );
      pstStartTime = convertedStartTime;
    }

    if (session.date && session.endTime) {
      // Get date in YYYY-MM-DD format
      const dateStr =
        session.date instanceof Date
          ? `${session.date.getFullYear()}-${String(session.date.getMonth() + 1).padStart(2, "0")}-${String(session.date.getDate()).padStart(2, "0")}`
          : String(session.date).split("T")[0];

      const { pstTime: convertedEndTime } = convertUTCTimeToPST(
        dateStr,
        session.endTime,
      );
      pstEndTime = convertedEndTime;
    }

    const startTime12 = this.convertTo12Hour(pstStartTime || session.startTime);
    const endTime12 = this.convertTo12Hour(pstEndTime || session.endTime);
    const durationFormatted =
      startTime12 && endTime12 ? `${startTime12} - ${endTime12}` : "";
    const formattedDate = this.formatDate(session.date); // Date is already in PST
    const hoursDecimal = this.minutesToHours(session.duration);

    // Get students from assignment
    const students =
      session.assignment?.students
        ?.map((as) => `${as.student?.firstName} ${as.student?.lastName}`)
        .filter(Boolean)
        .join(", ") || "";

    // Get subjects from assignment
    const subjects =
      session.assignment?.subjects
        ?.map((as) => as.subject?.name)
        .filter(Boolean)
        .join(", ") || "";

    // Get parents from students
    const parents = session.assignment?.students?.flatMap(
      (as) =>
        as.student?.studentParents?.map((sp) => ({
          firstName: sp.parent?.firstName,
          lastName: sp.parent?.lastName,
          email: sp.parent?.email,
          billingEmail: sp.parent?.billingEmail,
          street: sp.parent?.street,
          city: sp.parent?.city,
          state: sp.parent?.state,
          zip: sp.parent?.zip,
          mobilePhone: sp.parent?.mobilePhone,
          homePhone: sp.parent?.homePhone,
          workPhone: sp.parent?.workPhone,
          sourceId: sp.parent?.sourceId,
        })) || [],
    );
    // parent sorting based on created time or source_id
    const sortedParents = this.sortParentBySourceId(parents as Parent[]);
    return {
      Invoice: session.pId,
      Client:
        `${sortedParents[0]?.firstName} ${sortedParents[0]?.lastName}` || "",
      Tutor: session.tutor?.firstName + " " + session.tutor?.lastName || "",
      Students: students,
      Subjects: subjects,
      Date: formattedDate,
      Duration: durationFormatted,
      Hours: hoursDecimal,
      "Client hourly rate": session.assignment?.clientRate || 0,
      "Tutor hourly rate": session.assignment?.tutorRate || 0,
      "Client payment": session.clientPayment
        ? session.clientPayment * hoursDecimal
        : 0,
      "Tutor payment": session.tutorPayment
        ? session.tutorPayment * hoursDecimal
        : 0,
      Notes: session.notes || "",
      "Parent 1 First name": sortedParents[0]?.firstName || "",
      "Parent 1 Last name": sortedParents[0]?.lastName || "",
      "Parent 1 Email": sortedParents[0]?.email || "",
      "Parent 1 Billing email": sortedParents[0]?.billingEmail || "",
      "Parent 1 Street": sortedParents[0]?.street || "",
      "Parent 1 City": sortedParents[0]?.city || "",
      "Parent 1 State": sortedParents[0]?.state || "",
      "Parent 1 Zip": sortedParents[0]?.zip || "",
      "Parent 1 Mobile phone": sortedParents[0]?.mobilePhone || "",
      "Parent 1 Home phone": sortedParents[0]?.homePhone || "",
      "Parent 1 Work phone": sortedParents[0]?.workPhone || "",
      "Parent 2 First name": sortedParents[1]?.firstName || "",
      "Parent 2 Last name": sortedParents[1]?.lastName || "",
      "Parent 2 Email": sortedParents[1]?.email || "",
      "Parent 2 Billing email": sortedParents[1]?.billingEmail || "",
      "Parent 2 Street": sortedParents[1]?.street || "",
      "Parent 2 City": sortedParents[1]?.city || "",
      "Parent 2 State": sortedParents[1]?.state || "",
      "Parent 2 Zip": sortedParents[1]?.zip || "",
      "Parent 2 Mobile phone": sortedParents[1]?.mobilePhone || "",
      "Parent 2 Home phone": sortedParents[1]?.homePhone || "",
      "Parent 2 Work phone": sortedParents[1]?.workPhone || "",
    };
  }

  /**
   * Export assignment sessions as CSV (streaming version for large datasets)
   * @param filters Filters for querying sessions
   * @param writeRow Callback function to write CSV rows (called for each row)
   * @returns Promise that resolves when export is complete
   */
  async exportSessionsStream(
    filters: ExportSessionsDto,
    writeRow: (row: string) => Promise<void> | void,
  ): Promise<void> {
    const headers: string[] = Array.from(SESSION_CSV_HEADERS) as string[];

    // Write CSV headers
    await writeRow(convertHeadersToCSV(headers));

    let skip = 0;
    let hasMore = true;

    while (hasMore) {
      // Use a fresh query builder for each batch to avoid query timeout issues
      const batchQueryBuilder = this.buildSessionsQuery(filters);
      const sessions = await batchQueryBuilder
        .skip(skip)
        .take(BATCH_SIZE)
        .getMany();

      if (sessions.length === 0) {
        break;
      }

      // Transform and write each row
      for (const session of sessions) {
        const csvRow = this.transformSessionToCSVRow(session);
        await writeRow(convertRowToCSV(csvRow, headers));
      }

      // If we got fewer records than batch size, we're done
      if (sessions.length < BATCH_SIZE) {
        hasMore = false;
      } else {
        skip += BATCH_SIZE;
      }
    }
  }

  /**
   * Export assignment sessions as CSV (legacy method for backward compatibility)
   * @param filters Filters for querying sessions
   * @returns CSV string
   */
  async exportSessions(filters: ExportSessionsDto): Promise<string> {
    const queryBuilder = this.buildSessionsQuery(filters);
    const sessions = await queryBuilder.getMany();

    // Transform data for CSV export
    const csvData = sessions.map((session) =>
      this.transformSessionToCSVRow(session),
    );

    return convertToCSV(
      csvData as [],
      SESSION_CSV_HEADERS as unknown as string[],
    );
  }

  /**
   * Build query builder for students export with filters applied
   * @param filters Filters for querying students
   * @returns Query builder
   */
  private buildStudentsQuery(filters: ExportStudentsDto) {
    const queryBuilder = this.studentRepository
      .createQueryBuilder("student")
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .where("student.isDeleted = :isDeleted", { isDeleted: false });

    // Apply filters
    if (filters.status) {
      queryBuilder.andWhere("student.status = :status", {
        status: filters.status,
      });
    }

    if (filters.grade) {
      const grade = Number.parseInt(filters.grade);
      if (!Number.isNaN(grade)) {
        queryBuilder.andWhere("student.grade = :grade", {
          grade: grade,
        });
      }
    }

    if (filters.school) {
      queryBuilder.andWhere("student.school ILIKE :school", {
        school: `%${filters.school}%`,
      });
    }

    // Order by last name, first name
    queryBuilder
      .orderBy("student.lastName", "ASC")
      .addOrderBy("student.firstName", "ASC");
    // Order studentParents by createdAt to preserve insertion order
    queryBuilder.addOrderBy("studentParents.createdAt", "ASC");

    return queryBuilder;
  }

  /**
   * Capitalizes the first letter of gender value for display
   * @param gender Gender value (e.g., "male", "female", "other", "prefer_not_to_say")
   * @returns Capitalized gender value (e.g., "Male", "Female", "Other", "Prefer_not_to_say")
   */
  private capitalizeGender(gender?: string | null): string {
    if (!gender) {
      return "";
    }
    // Capitalize first letter, keep rest lowercase
    return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
  }

  /**
   * Transform student data to CSV row format
   * @param student Student entity
   * @returns CSV row object
   */
  private transformStudentToCSVRow(student: Student) {
    // Get parents array
    const parents = student.studentParents?.map((sp) => sp.parent) || [];
    const parent1 = parents[0];
    const parent2 = parents[1];

    return {
      "Student First name": student.firstName || "",
      "Student Last name": student.lastName || "",
      "Student Email": student.email || "",
      "Student Gender": this.capitalizeGender(student.gender),
      "Student Street": student.street || "",
      "Student City": student.city || "",
      "Student State": student.state || "",
      "Student Zip": student.zip || "",
      "Student Mobile phone": student.mobilePhone || "",
      "Student Home phone": student.homePhone || "",
      "Student School": student.school || "",
      "Student Grade": student.grade || "",
      "Student Graduation Year": student.graduationYear || "",
      "Student Notes": student.notes || "",
      "Parent 1 First name": parent1?.firstName || "",
      "Parent 1 Last name": parent1?.lastName || "",
      "Parent 1 Email": parent1?.email || "",
      "Parent 1 Street": parent1?.street || "",
      "Parent 1 City": parent1?.city || "",
      "Parent 1 State": parent1?.state || "",
      "Parent 1 Zip": parent1?.zip || "",
      "Parent 1 Mobile phone": (parent1?.mobilePhone || "").toString() || "",
      "Parent 1 Home phone": (parent1?.homePhone || "").toString() || "",
      "Parent 1 Work phone": (parent1?.workPhone || "").toString() || "",
      "Parent 2 First name": parent2?.firstName || "",
      "Parent 2 Last name": parent2?.lastName || "",
      "Parent 2 Email": parent2?.email || "",
      "Parent 2 Street": parent2?.street || "",
      "Parent 2 City": parent2?.city || "",
      "Parent 2 State": parent2?.state || "",
      "Parent 2 Zip": parent2?.zip || "",
      "Parent 2 Mobile phone": (parent2?.mobilePhone || "").toString() || "",
      "Parent 2 Home phone": (parent2?.homePhone || "").toString() || "",
      "Parent 2 Work phone": (parent2?.workPhone || "").toString() || "",
    };
  }

  /**
   * Export students as CSV (streaming version for large datasets)
   * @param filters Filters for querying students
   * @param writeRow Callback function to write CSV rows (called for each row)
   * @returns Promise that resolves when export is complete
   */
  async exportStudentsStream(
    filters: ExportStudentsDto,
    writeRow: (row: string) => Promise<void> | void,
  ): Promise<void> {
    const headers: string[] = Array.from(STUDENT_CSV_HEADERS) as string[];

    // Write CSV headers
    await writeRow(convertHeadersToCSV(headers));

    let skip = 0;
    let hasMore = true;

    while (hasMore) {
      // Use a fresh query builder for each batch to avoid query timeout issues
      const batchQueryBuilder = this.buildStudentsQuery(filters);
      const students = await batchQueryBuilder
        .skip(skip)
        .take(BATCH_SIZE)
        .getMany();

      if (students.length === 0) {
        break;
      }

      // Transform and write each row
      for (const student of students) {
        const csvRow = this.transformStudentToCSVRow(student);
        await writeRow(convertRowToCSV(csvRow, headers));
      }

      // If we got fewer records than batch size, we're done
      if (students.length < BATCH_SIZE) {
        hasMore = false;
      } else {
        skip += BATCH_SIZE;
      }
    }
  }

  /**
   * Export students as CSV (legacy method for backward compatibility)
   * @param filters Filters for querying students
   * @returns CSV string
   */
  async exportStudents(filters: ExportStudentsDto): Promise<string> {
    const queryBuilder = this.buildStudentsQuery(filters);
    const students = await queryBuilder.getMany();

    // Transform data for CSV export
    const csvData = students.map((student) =>
      this.transformStudentToCSVRow(student),
    );

    return convertToCSV(
      csvData as [],
      STUDENT_CSV_HEADERS as unknown as string[],
    );
  }
}
