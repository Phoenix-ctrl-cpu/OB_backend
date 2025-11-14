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
    this.logger.enter("createEmail");

    try {
      data["createdBy"] = currentUser.sub;
      const newEmail = await this.emailRepository.createEmail(data);
      this.logger.exit("createEmail");
      return newEmail;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating email: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createEmail");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createEmail",
        this.constructor.name,
      );
    }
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

  async getAllEmailsPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<PaginatedResponseDto<EmailResponseDto>> {
    this.logger.enter("getAllEmailsPaginated");

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    try {
      const [emails, total] =
        await this.emailRepository.findAndCountPaginated(queryDto);

      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      this.logger.exit("getAllEmailsPaginated");
      const response: PaginatedResponseDto<EmailResponseDto> = {
        data: emails.map((email: Email) => mapEmailToResponseDto(email)),
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      };
      return response;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated emails: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllEmailsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllEmailsPaginated",
        this.constructor.name,
      );
    }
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

  async submitHavingTroubleForm(
    formData: HavingTroubleFormDto,
  ): Promise<HavingTroubleFormResponseDto> {
    this.logger.enter("submitHavingTroubleForm");
    this.logger.debug(
      `Processing having trouble form submission from: ${formData.email}`,
    );

    try {
      const sanitize = (v: string) =>
        v
          .replace(/[\r\n]+/g, " ")
          .replace(/[\x00-\x1F\x7F]/g, "")
          .trim();

      const safeName = sanitize(formData.name);
      const safeEmail = sanitize(formData.email);
      const safeSubject = formData.subject ? sanitize(formData.subject) : "";
      const safeMessage = sanitize(formData.message);

      const emailSubject = safeSubject
        ? `${HAVING_TROUBLE_FORM_SUBJECT_PREFIX} - ${safeSubject}`
        : HAVING_TROUBLE_FORM_SUBJECT_PREFIX;

      let emailBody = HAVING_TROUBLE_FORM_EMAIL_TEMPLATE;
      emailBody = emailBody.replace("{name}", safeName);
      emailBody = emailBody.replace("{email}", safeEmail);
      emailBody = emailBody.replace(
        "{subject}",
        safeSubject ? `Subject: ${safeSubject}` : "",
      );
      emailBody = emailBody.replace("{message}", safeMessage);
      emailBody = emailBody.replace("{timestamp}", new Date().toISOString());

      const emailData: CreateEmailDto = {
        recipients: this.getSupportEmail(),
        subject: emailSubject,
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

      // Send the actual email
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

      // Map to response DTO
      const responseDto = mapEmailToHavingTroubleResponseDto(newEmail);

      this.logger.debug(
        `Having trouble form submission processed successfully`,
      );

      this.logger.exit("submitHavingTroubleForm");
      return responseDto;
    } catch (error: unknown) {
      this.logger.error(
        `Error processing having trouble form submission: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("submitHavingTroubleForm");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "submitHavingTroubleForm",
        this.constructor.name,
      );
    }
  }
}
