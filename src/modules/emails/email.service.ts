import { Injectable } from "@nestjs/common";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { CustomLogger } from "@logger/custom-logger";
import { EmailRepository } from "./repositories/email.repository";
import {
  CreateEmailDto,
  UpdateEmailDto,
  EmailResponseDto,
  mapEmailToResponseDto,
  HavingTroubleFormDto,
  HavingTroubleFormResponseDto,
  mapEmailToHavingTroubleResponseDto,
  EmailSearchDto,
} from "./dto/email.dto";
import { Email } from "./entities/email.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";
import { JwtUser } from "@common/types/jwt-user.type";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { EmailService as EmailSendingService } from "../email/email.service";
import {
  HAVING_TROUBLE_FORM_SUBJECT_PREFIX,
  HAVING_TROUBLE_FORM_EMAIL_TEMPLATE,
  HAVING_TROUBLE_FORM_SOURCE,
} from "@message/error.messages";
import { AppConfig } from "src/app.config";

@Injectable()
export class EmailService {
  private readonly logger = CustomLogger.create(EmailService.name);
  constructor(
    private readonly emailRepository: EmailRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
    private readonly emailSendingService: EmailSendingService,
  ) {}

  async createEmail(
    data: CreateEmailDto,
    currentUser: JwtUser,
  ): Promise<Email> {
    return this.executeWithErrorHandling("createEmail", async () => {
      data["createdBy"] = currentUser.sub;
      return await this.emailRepository.createEmail(data);
    });
  }

  private getSupportEmail(): string {
    const raw = AppConfig.get("SUPPORT_MAIL");
    const supportEmail = raw?.trim();
    if (!supportEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) {
      this.logger.error(
        "SUPPORT_MAIL environment variable is missing or invalid.",
      );
      throw new AppException(
        ErrorCodes.SUPPORT_EMAIL_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, "getSupportEmail"),
      );
    }
    return supportEmail;
  }

  /**
   * Builds a paginated response DTO from emails and total count
   */
  private buildPaginatedResponse(
    emails: Email[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResponseDto<EmailResponseDto> {
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      data: emails.map((email: Email) => mapEmailToResponseDto(email)),
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev,
    };
  }

  /**
   * Executes an operation with standard error handling and logging
   */
  private async executeWithErrorHandling<T>(
    methodName: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    this.logger.enter(methodName);
    try {
      const result = await operation();
      this.logger.exit(methodName);
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error in ${methodName}: ${(error as Error).message}`,
        error,
      );
      this.logger.exit(methodName);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        methodName,
        this.constructor.name,
      );
    }
  }

  async getAllEmailsPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<PaginatedResponseDto<EmailResponseDto>> {
    return this.executeWithErrorHandling("getAllEmailsPaginated", async () => {
      const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
      const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

      const [emails, total] =
        await this.emailRepository.findAndCountPaginated(queryDto);

      return this.buildPaginatedResponse(emails, total, page, limit);
    });
  }

  async searchEmails(
    queryDto: EmailSearchDto,
  ): Promise<PaginatedResponseDto<EmailResponseDto>> {
    return this.executeWithErrorHandling("searchEmails", async () => {
      const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
      const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

      this.logger.debug(
        `Searching emails with filters: ${JSON.stringify({
          recipients: queryDto.recipients || "none",
          subject: queryDto.subject || "none",
          body: queryDto.body || "none",
          source: queryDto.source || "none",
          sentFrom: queryDto.sentFrom || "none",
          sentTo: queryDto.sentTo || "none",
          page,
          limit,
        })}`,
      );

      const [emails, total] =
        await this.emailRepository.findAndCountWithFilters(queryDto);

      this.logger.debug(
        `Found ${emails.length} emails out of ${total} total matching filters`,
      );

      return this.buildPaginatedResponse(emails, total, page, limit);
    });
  }

  async getEmailById(id: string): Promise<Email | null> {
    this.logger.enter("getEmailById");
    try {
      const email = await this.emailRepository.findById(id);
      this.logger.exit("getEmailById");
      return email;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting email by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getEmailById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getEmailById",
        this.constructor.name,
      );
    }
  }

  async updateEmail(
    id: string,
    data: UpdateEmailDto,
    currentUser: JwtUser,
  ): Promise<Email | null> {
    this.logger.enter("updateEmail");
    try {
      const email = await this.emailRepository.updateEmail(
        id,
        data,
        currentUser,
      );
      this.logger.exit("updateEmail");
      return email;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateEmail");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateEmail",
        this.constructor.name,
      );
    }
  }

  async deleteEmail(id: string): Promise<void> {
    this.logger.enter("deleteEmail");
    try {
      const email = await this.emailRepository.findById(id);
      if (!email) {
        throw new AppException(
          ErrorCodes.EMAIL_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteEmail"),
        );
      }
      await this.emailRepository.deleteEmail(id);
      this.logger.exit("deleteEmail");
    } catch (error: unknown) {
      this.logger.error(
        `Error deleting email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("deleteEmail");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteEmail",
        this.constructor.name,
      );
    }
  }

  /**
   * Sanitizes string input by removing control characters and normalizing whitespace
   */
  private sanitizeInput(input: string): string {
    return input
      .replace(/[\r\n]+/g, " ")
      .replace(/[\x00-\x1F\x7F]/g, "")
      .trim();
  }

  /**
   * Builds email body by replacing template placeholders
   */
  private buildEmailBody(
    template: string,
    name: string,
    email: string,
    message: string,
  ): string {
    return template
      .replace("{name}", name)
      .replace("{email}", email)
      .replace("{message}", message)
      .replace("{timestamp}", new Date().toISOString());
  }

  /**
   * Attempts to send email and logs the result without throwing errors
   */
  private async sendEmailSafely(emailData: CreateEmailDto): Promise<void> {
    this.logger.debug(`Sending email to: ${emailData.recipients}`);
    try {
      const emailSent = await this.emailSendingService.sendEmail({
        to: emailData.recipients,
        subject: emailData.subject,
        text: emailData.body,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        html: emailData.body.replaceAll("\n", "<br>"), // Convert line breaks to HTML
      });

      if (emailSent) {
        this.logger.debug(
          `Email sent successfully to: ${emailData.recipients}`,
        );
      } else {
        this.logger.warn(`Email sending failed for: ${emailData.recipients}`);
      }
    } catch (emailError) {
      this.logger.error(
        `Failed to send email: ${(emailError as Error).message}`,
        emailError,
      );
      // Don't throw error - we still want to return success since the record was saved
      // The email sending failure should be logged but not block the response
    }
  }

  async submitHavingTroubleForm(
    formData: HavingTroubleFormDto,
  ): Promise<HavingTroubleFormResponseDto> {
    return this.executeWithErrorHandling(
      "submitHavingTroubleForm",
      async () => {
        this.logger.debug(
          `Processing having trouble form submission from: ${formData.email}`,
        );

        const safeName = this.sanitizeInput(formData.name);
        const safeEmail = this.sanitizeInput(formData.email);
        const safeMessage = this.sanitizeInput(formData.message);

        const emailBody = this.buildEmailBody(
          HAVING_TROUBLE_FORM_EMAIL_TEMPLATE,
          safeName,
          safeEmail,
          safeMessage,
        );

        const emailData: CreateEmailDto = {
          recipients: this.getSupportEmail(),
          subject: HAVING_TROUBLE_FORM_SUBJECT_PREFIX,
          body: emailBody,
          source: HAVING_TROUBLE_FORM_SOURCE,
        };

        this.logger.debug(
          `Creating email record for having trouble form submission`,
        );

        // Create the email record (without createdBy since this is a public form)
        const newEmail = await this.emailRepository.createEmail({
          ...emailData,
          createdBy: null, // Public form submission, no user context
        });

        this.logger.debug(
          `Email record created successfully with ID: ${newEmail.id}`,
        );

        // Send the actual email (non-blocking)
        await this.sendEmailSafely(emailData);

        const responseDto = mapEmailToHavingTroubleResponseDto(newEmail);

        this.logger.debug(
          `Having trouble form submission processed successfully`,
        );

        return responseDto;
      },
    );
  }
}
