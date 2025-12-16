import { Injectable, Inject, forwardRef } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import sgMail from "@sendgrid/mail";
import { AppConfig } from "../../app.config";
import { generateNotificationEmailTemplate } from "./templates/notification.template";
import {
  PASSWORD_RESET_EMAIL_SUBJECT,
  PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
  ADMIN_PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
  TUTOR_WELCOME_EMAIL_SUBJECT,
  ADMIN_TUTOR_JOINING_NOTIFICATION_SUBJECT,
  ASSIGNMENT_NOTIFICATION_EMAIL_SUBJECT,
  SESSION_DELETION_NOTIFICATION_EMAIL_SUBJECT,
  LATE_SESSION_COACH_NOTIFICATION_EMAIL_SUBJECT,
  LATE_SESSION_ADMIN_NOTIFICATION_EMAIL_SUBJECT,
  SESSION_EDIT_NOTIFICATION_EMAIL_SUBJECT,
} from "@message/error.messages";
import { generatePasswordResetEmailTemplate } from "@templates/passwordReset.template";
import {
  generatePasswordChangeEmailTemplate,
  generateAdminPasswordChangeNotificationTemplate,
  PasswordChangeEmailData,
  AdminPasswordChangeNotificationData,
} from "@templates/passwordChange.template";
import {
  generateTutorWelcomeEmailTemplate,
  TutorWelcomeEmailData,
} from "./templates/tutorWelcome.template";
import {
  generateAdminTutorNotificationTemplate,
  AdminTutorNotificationData,
} from "./templates/adminTutorNotification.template";
import {
  generateAssignmentNotificationEmailTemplate,
  AssignmentNotificationEmailData,
} from "./templates/assignmentNotification.template";
import {
  generateSessionDeletionNotificationEmailTemplate,
  SessionDeletionNotificationEmailData,
} from "./templates/sessionDeletionNotification.template";
import {
  generateLateSessionCoachNotificationEmailTemplate,
  generateLateSessionAdminNotificationEmailTemplate,
  LateSessionCoachNotificationEmailData,
  LateSessionAdminNotificationEmailData,
} from "./templates/lateSessionNotification.template";
import {
  generateSessionEditNotificationEmailTemplate,
  SessionEditNotificationEmailData,
} from "./templates/sessionEditNotification.template";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { EmailRepository } from "../emails/repositories/email.repository";

export interface EmailOptions {
  to: string | string[];
  subject?: string;
  text?: string;
  html?: string;
  templateId?: string;
  dynamicTemplateData?: Record<string, string>;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    content: string;
    filename: string;
    type?: string;
    disposition?: string;
  }>;
}

export interface WelcomeEmailData {
  firstName: string;
  lastName?: string;
  email: string;
  password?: string;
  loginUrl?: string;
  baseUrl?: string;
}

export interface PasswordResetEmailData {
  firstName: string;
  email: string;
  resetLink: string;
  expiryTime: string;
}

@Injectable()
export class EmailService {
  private readonly logger = CustomLogger.create(EmailService.name);
  private readonly defaultFromEmail: string;

  constructor(
    @Inject(forwardRef(() => EmailRepository))
    private readonly emailRepository: EmailRepository,
  ) {
    this.logger.enter("EmailService Constructor");

    // Initialize SendGrid
    const apiKey = AppConfig.get("SENDGRID_API_KEY");
    if (!apiKey) {
      this.logger.error("SendGrid API key not found in configuration");
      throw new AppException(
        ErrorCodes.SENDGRID_API_KEY_REQUIRED,
        new CustomExceptionSource(
          this.constructor.name,
          "EmailService Constructor",
        ),
      );
    }

    sgMail.setApiKey(apiKey);
    this.defaultFromEmail =
      AppConfig.get("SENDGRID_FROM_EMAIL") || "noreply@cardinal-education.com";

    this.logger.exit("EmailService Constructor");
  }

  /**
   * Store email information in database
   * @param recipients - Email recipients (string or array)
   * @param subject - Email subject
   * @param body - Email body (text or html)
   * @param source - Source/type of email
   * @returns Promise<void>
   */
  private async storeEmailInDatabase(
    recipients: string | string[],
    subject: string,
    body: string,
    source: string,
  ): Promise<void> {
    try {
      // Convert recipients array to comma-separated string if needed
      const recipientsStr = Array.isArray(recipients)
        ? recipients.join(", ")
        : recipients;

      await this.emailRepository.createEmail({
        recipients: recipientsStr,
        subject: subject,
        body: body,
        source: source,
        createdBy: null, // System-generated email
      });

      this.logger.debug(`Email stored in database, source: ${source}`);
    } catch (error: unknown) {
      // Log error but don't fail email sending
      this.logger.error(
        `Failed to store email in database: ${(error as Error).message}`,
        error,
      );
    }
  }

  /**
   * Send a basic email
   * @param emailOptions - Email configuration options
   * @param source - Optional source/type identifier for database storage
   * @returns Promise<boolean> - Success status
   */
  async sendEmail(
    emailOptions: EmailOptions,
    source: string = "general",
  ): Promise<boolean> {
    this.logger.enter("sendEmail");
    this.logger.debug(
      `Sending email with options: ${JSON.stringify({
        to: emailOptions.to,
        subject: emailOptions.subject,
        from: emailOptions.from || this.defaultFromEmail,
        hasText: !!emailOptions.text,
        hasHtml: !!emailOptions.html,
        hasTemplate: !!emailOptions.templateId,
        hasAttachments: !!emailOptions.attachments,
      })}`,
    );

    try {
      const msg = {
        to: emailOptions.to,
        from: emailOptions.from || this.defaultFromEmail,
        subject: emailOptions.subject,
        text: emailOptions.text,
        html: emailOptions.html,
        templateId: emailOptions.templateId,
        dynamicTemplateData: emailOptions.dynamicTemplateData,
        cc: emailOptions.cc,
        bcc: emailOptions.bcc,
        attachments: emailOptions.attachments,
      };

      // Remove undefined fields
      for (const key of Object.keys(msg)) {
        if (msg[key] === undefined) {
          delete msg[key];
        }
      }

      this.logger.debug(`Sending email to: ${emailOptions.to}`);
      // TOOD: Uncomment this when sendgrid is configured
      const mailRes = await sgMail.send(msg);
      this.logger.debug(`Email sent successfully:: ${JSON.stringify(mailRes)}`);

      // Store email in database after successful send
      await this.storeEmailInDatabase(
        emailOptions.to,
        emailOptions.subject || "No Subject",
        emailOptions.html || emailOptions.text || "",
        source,
      );

      this.logger.exit("sendEmail");
      return true;
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;
      this.logger.error(`Failed to send email: ${errorMessage}`, error);

      // Store failed email attempt in database with error details in body
      const failedEmailBody = `
=== EMAIL DELIVERY FAILED ===

Error: ${errorMessage}

--- Original Email Content ---
${emailOptions.text || emailOptions.html || "No content"}

--- Error Details ---
Timestamp: ${new Date().toISOString()}
Recipients: ${Array.isArray(emailOptions.to) ? emailOptions.to.join(", ") : emailOptions.to}
Subject: ${emailOptions.subject || "No Subject"}
Source: ${source}
      `.trim();

      await this.storeEmailInDatabase(
        emailOptions.to,
        `[FAILED] ${emailOptions.subject || "No Subject"}`,
        failedEmailBody,
        source,
      );

      this.logger.exit("sendEmail");
      throw error;
    }
  }

  /**
   * Send custom notification email
   * @param to - Recipient email
   * @param subject - Email subject
   * @param message - Email message
   * @returns Promise<boolean> - Success status
   */
  async sendNotificationEmail(
    to: string,
    subject: string,
    message: string,
  ): Promise<boolean> {
    this.logger.enter("sendNotificationEmail");
    this.logger.debug(
      `Sending notification email to: ${to} with subject: "${subject}"`,
    );

    try {
      const emailOptions: EmailOptions = {
        to,
        subject,
        html: generateNotificationEmailTemplate(subject, message),
        text: message,
      };

      this.logger.debug(`Notification email options prepared for: ${to}`);
      const result = await this.sendEmail(emailOptions, "notification-email");
      this.logger.debug(`Notification email sent successfully to: ${to}`);
      this.logger.exit("sendNotificationEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send notification email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendNotificationEmail");
      throw error;
    }
  }

  /**
   * Send password reset email
   * @param userData - User data for password reset email
   * @returns Promise<boolean> - Success status
   */
  async sendPasswordResetEmail(
    userData: PasswordResetEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendPasswordResetEmail");
    this.logger.debug(
      `Sending password reset email to: ${userData.email} for user: ${userData.firstName}`,
    );

    try {
      const emailOptions: EmailOptions = {
        to: userData.email,
        subject: PASSWORD_RESET_EMAIL_SUBJECT,
        html: generatePasswordResetEmailTemplate(userData),
        text: `Hello ${userData.firstName}, you requested a password reset. Click the link to reset your password: ${userData.resetLink}. This link will expire in ${userData.expiryTime}.`,
      };

      this.logger.debug(
        `Password reset email options prepared for: ${userData.email}`,
      );
      const result = await this.sendEmail(emailOptions, "password-reset");
      this.logger.debug(
        `Password reset email sent successfully to: ${userData.email}`,
      );
      this.logger.exit("sendPasswordResetEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send password reset email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendPasswordResetEmail");
      throw error;
    }
  }

  /**
   * Send bulk emails
   * @param emails - Array of email options
   * @returns Promise<boolean[]> - Array of success statuses
   */
  async sendBulkEmails(emails: EmailOptions[]): Promise<boolean[]> {
    this.logger.enter("sendBulkEmails");
    this.logger.debug(`Sending bulk emails to ${emails.length} recipients`);

    try {
      this.logger.debug("Processing bulk email requests in parallel");
      const results = await Promise.allSettled(
        emails.map((email) => this.sendEmail(email, "bulk-email")),
      );

      const successStatuses = results.map((result) =>
        result.status === "fulfilled" ? result.value : false,
      );

      const successCount = successStatuses.filter(Boolean).length;
      this.logger.debug(
        `Bulk email results: ${successCount}/${emails.length} successful`,
      );
      this.logger.exit("sendBulkEmails");
      return successStatuses;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send bulk emails: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendBulkEmails");
      throw error;
    }
  }

  /**
   * Send password change notification email to user
   * @param userData - User data for password change notification
   * @returns Promise<boolean> - Success status
   */
  async sendPasswordChangeNotification(
    userData: PasswordChangeEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendPasswordChangeNotification");
    this.logger.debug(
      `Sending password change notification to: ${userData.email} for user: ${userData.firstName}`,
    );

    try {
      const emailOptions: EmailOptions = {
        to: userData.email,
        subject: PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
        html: generatePasswordChangeEmailTemplate(userData),
        text: `Hello ${userData.firstName}, your password was recently changed. If you did not make this change, please contact support immediately.`,
      };

      this.logger.debug(
        `Password change notification email options prepared for: ${userData.email}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "password-change-notification",
      );
      this.logger.debug(
        `Password change notification email sent successfully to: ${userData.email}`,
      );
      this.logger.exit("sendPasswordChangeNotification");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send password change notification: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendPasswordChangeNotification");
      // Don't throw error - we don't want to fail the password change if email fails
      return false;
    }
  }

  /**
   * Send admin notification about password change
   * @param adminEmail - Admin email address
   * @param notificationData - Data for admin notification
   * @returns Promise<boolean> - Success status
   */
  async sendAdminPasswordChangeNotification(
    notificationData: AdminPasswordChangeNotificationData,
  ): Promise<boolean> {
    this.logger.enter("sendAdminPasswordChangeNotification");

    try {
      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: ADMIN_PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
        html: generateAdminPasswordChangeNotificationTemplate(notificationData),
        text: `Admin notification: Password for user ${notificationData.targetUserEmail} (${notificationData.targetUserFirstName}) was changed by ${notificationData.changedByAdminEmail} at ${notificationData.timestamp}.`,
      };

      this.logger.debug(
        `Admin password change notification email options prepared for: ${adminEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "admin-password-change-notification",
      );
      this.logger.debug(
        `Admin password change notification email sent successfully to: ${adminEmail}`,
      );
      this.logger.exit("sendAdminPasswordChangeNotification");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send admin password change notification: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendAdminPasswordChangeNotification");
      // Don't throw error - we don't want to fail the password change if email fails
      return false;
    }
  }

  /**
   * Send tutor welcome email with password
   * @param userData - Tutor user data including password
   * @returns Promise<boolean> - Success status
   */
  async sendTutorWelcomeEmail(
    userData: TutorWelcomeEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendTutorWelcomeEmail");
    this.logger.debug(
      `Sending tutor welcome email to: ${userData.email} for tutor: ${userData.firstName}`,
    );

    try {
      const fullName = userData.lastName
        ? `${userData.firstName} ${userData.lastName}`
        : userData.firstName;

      // Build text content to match the format shown in the image
      let textContent = `Hello ${fullName},\n`;
      textContent += `Welcome to Cardinal Education, you can access your account by signing into our portal with the following info:\n\n`;

      if (userData.loginUrl) {
        textContent += `Login page: ${userData.loginUrl}\n`;
      }

      textContent += `Username: ${userData.email}\n`;
      textContent += `Password: ${userData.password}\n`;
      textContent += `\nThank you,\n- Cardinal Education`;

      const emailOptions: EmailOptions = {
        to: userData.email,
        subject: TUTOR_WELCOME_EMAIL_SUBJECT,
        html: generateTutorWelcomeEmailTemplate({
          ...userData,
          baseUrl: AppConfig.get("FRONTEND_URL"),
        }),
        text: textContent,
      };

      this.logger.debug(
        `Tutor welcome email options prepared for: ${userData.email}`,
      );
      const result = await this.sendEmail(emailOptions, "tutor-welcome-email");
      this.logger.debug(
        `Tutor welcome email sent successfully to: ${userData.email}`,
      );
      this.logger.exit("sendTutorWelcomeEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send tutor welcome email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendTutorWelcomeEmail");
      // Don't throw error - we don't want to fail user creation if email fails
      return false;
    }
  }

  /**
   * Send admin notification about new tutor joining
   * @param adminEmail - Admin email address
   * @param notificationData - Data for admin notification
   * @returns Promise<boolean> - Success status
   */
  async sendAdminTutorJoiningNotification(
    notificationData: AdminTutorNotificationData,
  ): Promise<boolean> {
    this.logger.enter("sendAdminTutorJoiningNotification");

    try {
      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: ADMIN_TUTOR_JOINING_NOTIFICATION_SUBJECT,
        html: generateAdminTutorNotificationTemplate(notificationData),
        text: `Admin notification: New tutor ${notificationData.tutorFirstName} ${notificationData.tutorLastName} (${notificationData.tutorEmail}) has joined the platform. Password: ${notificationData.tutorPassword}. Joined on: ${notificationData.timestamp}.`,
      };

      this.logger.debug(
        `Admin tutor joining notification email options prepared for: ${adminEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "admin-tutor-joining-notification",
      );
      this.logger.debug(
        `Admin tutor joining notification email sent successfully to: ${adminEmail}`,
      );
      this.logger.exit("sendAdminTutorJoiningNotification");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send admin tutor joining notification: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendAdminTutorJoiningNotification");
      // Don't throw error - we don't want to fail user creation if email fails
      return false;
    }
  }

  /**
   * Send assignment notification email to tutor
   * @param assignmentData - Assignment data for the email
   * @returns Promise<boolean> - Success status
   */
  async sendAssignmentNotificationEmail(
    assignmentData: AssignmentNotificationEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendAssignmentNotificationEmail");
    this.logger.debug(
      `Sending assignment notification email to tutor: ${assignmentData.tutorEmail} for assignment: ${assignmentData.assignmentId}`,
    );

    try {
      const studentNamesText =
        assignmentData.studentNames && assignmentData.studentNames.length > 0
          ? assignmentData.studentNames.join(", ")
          : "No students assigned";
      const subjectNamesText =
        assignmentData.subjectNames && assignmentData.subjectNames.length > 0
          ? assignmentData.subjectNames.join(", ")
          : "No subjects assigned";

      const detailsText = assignmentData.assignmentUrl
        ? `Please click the link to log a session: ${assignmentData.assignmentUrl}`
        : "Please log in to your account to view details.";

      const textContent = `Hello ${assignmentData.tutorName},

A new assignment was created on your account. Please review the details of your assignment below:

a. Student Name: ${studentNamesText}
b. Subject: ${subjectNamesText}
c. Coach Rate: $${assignmentData.tutorRate.toFixed(2)}
d. ${detailsText}`;

      const emailOptions: EmailOptions = {
        to: assignmentData.tutorEmail,
        subject: ASSIGNMENT_NOTIFICATION_EMAIL_SUBJECT,
        html: generateAssignmentNotificationEmailTemplate(assignmentData),
        text: textContent,
      };

      this.logger.debug(
        `Assignment notification email options prepared for: ${assignmentData.tutorEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "assignment-notification",
      );
      this.logger.debug(
        `Assignment notification email sent successfully to: ${assignmentData.tutorEmail}`,
      );
      this.logger.exit("sendAssignmentNotificationEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send assignment notification email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendAssignmentNotificationEmail");
      // Don't throw error - we don't want to fail assignment creation if email fails
      return false;
    }
  }

  /**
   * Send session deletion notification email to admin
   * @param sessionDeletionData - Session deletion data for the email
   * @returns Promise<boolean> - Success status
   */
  async sendSessionDeletionNotificationEmail(
    sessionDeletionData: SessionDeletionNotificationEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendSessionDeletionNotificationEmail");
    this.logger.debug(
      `Sending session deletion notification email to admin for session deletion by coach: ${sessionDeletionData.coachName}`,
    );

    try {
      const textContent = `Hi Connect,

${sessionDeletionData.coachName} has deleted a session with ${sessionDeletionData.studentName}.

Please see the details below:

a. Student Name: ${sessionDeletionData.studentName}
b. Subject: ${sessionDeletionData.subjectName}
c. Date of Session: ${sessionDeletionData.sessionDate}
d. Date of Deletion: ${sessionDeletionData.deletionDate}`;

      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: SESSION_DELETION_NOTIFICATION_EMAIL_SUBJECT,
        html: generateSessionDeletionNotificationEmailTemplate(
          sessionDeletionData,
        ),
        text: textContent,
      };

      this.logger.debug(
        `Session deletion notification email options prepared for admin: ${adminEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "session-deletion-notification",
      );
      this.logger.debug(
        `Session deletion notification email sent successfully to admin: ${adminEmail}`,
      );
      this.logger.exit("sendSessionDeletionNotificationEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send session deletion notification email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendSessionDeletionNotificationEmail");
      // Don't throw error - we don't want to fail session deletion if email fails
      return false;
    }
  }

  /**
   * Send late session logging notification email to admin
   * @param lateSessionData - Late session data for the email
   * @returns Promise<boolean> - Success status
   */
  async sendLateSessionAdminNotificationEmail(
    lateSessionData: LateSessionAdminNotificationEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendLateSessionAdminNotificationEmail");
    this.logger.debug(
      `Sending late session admin notification email to admin for session by coach: ${lateSessionData.coachName}`,
    );

    try {
      const lateDuration = this.formatLateDuration(
        lateSessionData.daysLate,
        lateSessionData.hoursLate,
      );

      lateSessionData.lateDuration = lateDuration;

      const textContent = `Hi Connect,

${lateSessionData.coachName} has logged a session with ${lateSessionData.studentName} ${lateDuration} late.

Please see the details below:

a. Student Name: ${lateSessionData.studentName}
b. Subject: ${lateSessionData.subjectName}
c. Date of Session: ${lateSessionData.sessionDate}
d. Date of Submission: ${lateSessionData.submissionDate}

The coach has also been sent a notification about the late submission.`;

      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: LATE_SESSION_ADMIN_NOTIFICATION_EMAIL_SUBJECT,
        html: generateLateSessionAdminNotificationEmailTemplate(
          lateSessionData,
        ),
        text: textContent,
      };

      this.logger.debug(
        `Late session admin notification email options prepared for admin: ${adminEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "late-session-admin-notification",
      );
      this.logger.debug(
        `Late session admin notification email sent successfully to admin: ${adminEmail}`,
      );
      this.logger.exit("sendLateSessionAdminNotificationEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send late session admin notification email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendLateSessionAdminNotificationEmail");
      // Don't throw error - we don't want to fail session creation if email fails
      return false;
    }
  }

  /**
   * Send late session logging notification emails to both coach and admin
   * @param coachEmail - Coach email address
   * @param coachData - Coach notification data
   * @param adminData - Admin notification data
   * @returns Promise<boolean[]> - Array of success statuses [coach, admin]
   */
  async sendLateSessionNotificationEmails(
    coachEmail: string,
    coachData: LateSessionCoachNotificationEmailData,
    adminData: LateSessionAdminNotificationEmailData,
  ): Promise<boolean[]> {
    this.logger.enter("sendLateSessionNotificationEmails");
    this.logger.debug(
      `Sending late session notification emails to coach: ${coachEmail} and admin`,
    );

    try {
      if (!coachEmail) {
        this.logger.warn(
          "Coach email is missing; skipping coach late session notification.",
        );
      }

      const lateDurationTxt = this.formatLateDuration(
        coachData.daysLate,
        coachData.hoursLate,
      );

      coachData.lateDurationTxt = lateDurationTxt;

      const tasks: Promise<boolean>[] = [];

      // Send coach notification
      if (coachEmail) {
        const coachTextContent = `Hi ${coachData.coachName},

Your session for ${coachData.studentName} on ${coachData.sessionDate} at ${coachData.sessionTime} was logged ${lateDurationTxt} late.

This is a reminder to please log your student sessions within ${coachData.defaultValidationHours} hours of completion. Late logs will affect your payroll and client invoices.`;

        const coachEmailOptions: EmailOptions = {
          to: coachEmail,
          subject: LATE_SESSION_COACH_NOTIFICATION_EMAIL_SUBJECT,
          html: generateLateSessionCoachNotificationEmailTemplate(coachData),
          text: coachTextContent,
        };
        tasks.push(
          this.sendEmail(coachEmailOptions, "late-session-coach-notification"),
        );
      }

      // Admin email will be validated inside this method, but add explicit guard for clarity
      tasks.push(this.sendLateSessionAdminNotificationEmail(adminData));

      const results = await Promise.all(tasks);
      const coachResult = coachEmail ? results[0] : false;
      const adminResult = results.at(-1);

      this.logger.debug(
        `Late session notification emails sent - Coach: ${coachResult}, Admin: ${adminResult}`,
      );
      this.logger.exit("sendLateSessionNotificationEmails");
      return [coachResult, adminResult];
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send late session notification emails: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendLateSessionNotificationEmails");
      // Don't throw error - we don't want to fail session creation if email fails
      return [false, false];
    }
  }

  /**
   * Formats the late duration text based on days and hours late
   */
  private formatLateDuration(daysLate: number, hoursLate: number): string {
    if (daysLate > 0) {
      const dayText = `${daysLate} day${daysLate > 1 ? "s" : ""}`;
      const hourText = `${hoursLate} hour${hoursLate > 1 ? "s" : ""}`;
      return `${dayText} ${hourText}`;
    } else {
      return `${hoursLate} hour${hoursLate > 1 ? "s" : ""}`;
    }
  }

  /**
   * Send session edit notification email to admin
   * @param sessionEditData - Session edit data for the email
   * @returns Promise<boolean> - Success status
   */
  async sendSessionEditNotificationEmail(
    sessionEditData: SessionEditNotificationEmailData,
  ): Promise<boolean> {
    this.logger.enter("sendSessionEditNotificationEmail");
    this.logger.debug(
      `Sending session edit notification email to admin for session edited by coach: ${sessionEditData.coachName}`,
    );

    try {
      const textContent = `Hi Connect,

This is to notify you that ${sessionEditData.coachName} has edited a session log for ${sessionEditData.assignmentNumber} – ${sessionEditData.assignmentName} on ${sessionEditData.editDateTime}.

Please see the details below for reference:

Student Name: ${sessionEditData.studentName}

Previous Log Entry: ${sessionEditData.previousSessionDate}, ${sessionEditData.previousSessionTime}, ${sessionEditData.previousSessionDuration}

Updated Log Entry: ${sessionEditData.updatedSessionDate}, ${sessionEditData.updatedSessionTime}, ${sessionEditData.updatedSessionDuration}`;

      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: SESSION_EDIT_NOTIFICATION_EMAIL_SUBJECT,
        html: generateSessionEditNotificationEmailTemplate(sessionEditData),
        text: textContent,
      };

      this.logger.debug(
        `Session edit notification email options prepared for admin: ${adminEmail}`,
      );
      const result = await this.sendEmail(
        emailOptions,
        "session-edit-notification",
      );
      this.logger.debug(
        `Session edit notification email sent successfully to admin: ${adminEmail}`,
      );
      this.logger.exit("sendSessionEditNotificationEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send session edit notification email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendSessionEditNotificationEmail");
      // Don't throw error - we don't want to fail session update if email fails
      return false;
    }
  }
}
