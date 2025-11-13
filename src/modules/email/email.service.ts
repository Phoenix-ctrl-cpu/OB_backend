import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import sgMail from "@sendgrid/mail";
import { AppConfig } from "../../app.config";
import { generateWelcomeEmailTemplate } from "./templates/welcome.template";
import { generateNotificationEmailTemplate } from "./templates/notification.template";
import {
  WELCOME_EMAIL_SUBJECT,
  PASSWORD_RESET_EMAIL_SUBJECT,
  PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
  ADMIN_PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
} from "@message/error.messages";
import { generatePasswordResetEmailTemplate } from "@templates/passwordReset.template";
import {
  generatePasswordChangeEmailTemplate,
  generateAdminPasswordChangeNotificationTemplate,
  PasswordChangeEmailData,
  AdminPasswordChangeNotificationData,
} from "@templates/passwordChange.template";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";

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
  email: string;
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

  constructor() {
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
   * Send a basic email
   * @param emailOptions - Email configuration options
   * @returns Promise<boolean> - Success status
   */
  async sendEmail(emailOptions: EmailOptions): Promise<boolean> {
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
      this.logger.exit("sendEmail");
      return true;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendEmail");
      throw error;
    }
  }

  /**
   * Send welcome email to new user
   * @param userData - User data for welcome email
   * @returns Promise<boolean> - Success status
   */
  async sendWelcomeEmail(userData: WelcomeEmailData): Promise<boolean> {
    this.logger.enter("sendWelcomeEmail");
    this.logger.debug(
      `Sending welcome email to: ${userData.email} for user: ${userData.firstName}`,
    );

    try {
      const emailOptions: EmailOptions = {
        to: userData.email,
        subject: WELCOME_EMAIL_SUBJECT,
        html: generateWelcomeEmailTemplate(userData),
        text: `Welcome to Cardinal Education, ${userData.firstName}! Your account has been created successfully.`,
      };

      this.logger.debug(
        `Welcome email options prepared for: ${userData.email}`,
      );
      this.logger.debug(
        `Welcome email options: ${JSON.stringify(emailOptions)}`,
      );
      const result = await this.sendEmail(emailOptions);
      this.logger.exit("sendWelcomeEmail");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Failed to send welcome email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("sendWelcomeEmail");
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
      const result = await this.sendEmail(emailOptions);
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
      const result = await this.sendEmail(emailOptions);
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
        emails.map((email) => this.sendEmail(email)),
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
      const result = await this.sendEmail(emailOptions);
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
    adminEmail: string,
    notificationData: AdminPasswordChangeNotificationData,
  ): Promise<boolean> {
    this.logger.enter("sendAdminPasswordChangeNotification");
    this.logger.debug(
      `Sending admin password change notification to: ${adminEmail}`,
    );

    try {
      const emailOptions: EmailOptions = {
        to: adminEmail,
        subject: ADMIN_PASSWORD_CHANGE_NOTIFICATION_SUBJECT,
        html: generateAdminPasswordChangeNotificationTemplate(notificationData),
        text: `Admin notification: Password for user ${notificationData.targetUserEmail} (${notificationData.targetUserFirstName}) was changed by ${notificationData.changedByAdminEmail} at ${notificationData.timestamp}.`,
      };

      this.logger.debug(
        `Admin password change notification email options prepared for: ${adminEmail}`,
      );
      const result = await this.sendEmail(emailOptions);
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
}
