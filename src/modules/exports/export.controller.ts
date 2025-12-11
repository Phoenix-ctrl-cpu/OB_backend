import {
  Controller,
  Get,
  Query,
  Res,
  HttpStatus,
  UseGuards,
} from "@nestjs/common";
import { Response } from "express";
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiSecurity,
} from "@nestjs/swagger";
import { ExportService } from "./export.service";
import { ExportSessionsDto, ExportStudentsDto } from "./dto/export.dto";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import {
  CSV_MIME_TYPE,
  SESSION_EXPORT_FILENAME_PREFIX,
  STUDENT_EXPORT_FILENAME_PREFIX,
  CSV_FILE_EXTENSION,
} from "./constants/export.constants";
import {
  EXPORT_SESSIONS_API_OPERATION,
  EXPORT_SESSIONS_SUCCESS_RESPONSE,
  EXPORT_SESSIONS_BAD_REQUEST_RESPONSE,
  EXPORT_SESSIONS_INTERNAL_ERROR_RESPONSE,
  EXPORT_STUDENTS_API_OPERATION,
  EXPORT_STUDENTS_SUCCESS_RESPONSE,
  EXPORT_STUDENTS_BAD_REQUEST_RESPONSE,
  EXPORT_STUDENTS_INTERNAL_ERROR_RESPONSE,
} from "@swagger/export/export.crud.constants";
import { CustomLogger } from "@logger/custom-logger";
import { streamCsvResponse } from "./utils/stream.util";

@ApiTags("exports")
@Controller("exports")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(RoleGuard, PermissionGuard)
export class ExportController {
  private readonly logger = CustomLogger.create(ExportController.name);

  constructor(private readonly exportService: ExportService) {}

  /**
   * Generates a timestamp string in YYYYMMDDHHmmss format
   */
  private generateTimestamp(): string {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");
  }

  /**
   * Generates a filename with timestamp
   */
  private generateFilename(prefix: string): string {
    const timestamp = this.generateTimestamp();
    return `${prefix}-${timestamp}${CSV_FILE_EXTENSION}`;
  }

  /**
   * Sets CSV response headers
   */
  private setCsvHeaders(res: Response, filename: string): void {
    res.setHeader("Content-Type", CSV_MIME_TYPE);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  }

  /**
   * Safely converts an unknown error to a string representation
   * Never uses String() on objects to avoid '[object Object]'
   */
  private errorToString(error: unknown): string {
    if (error === null) {
      return "null";
    }
    const errorType = typeof error;
    if (errorType === "object") {
      // Always use JSON.stringify for objects to avoid '[object Object]'
      return JSON.stringify(error);
    }
    // Explicitly handle each primitive type to ensure String() is never called on objects
    if (errorType === "string") {
      return error as string;
    }
    if (
      errorType === "number" ||
      errorType === "boolean" ||
      errorType === "undefined"
    ) {
      return String(error);
    }
    // Handle remaining types: symbol, bigint, function
    // These are safe to convert with String()
    return String(error);
  }

  /**
   * Handles export errors
   */
  private handleExportError(
    error: unknown,
    res: Response,
    exportType: string,
  ): void {
    // Log full error details internally for debugging
    const errorMessage =
      error instanceof Error ? error : new Error(this.errorToString(error));
    this.logger.error(`Failed to export ${exportType}`, errorMessage);

    if (res.headersSent) {
      // If headers already sent, just end the response
      res.end();
    } else {
      // Return generic error message without exposing internal details
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: `Failed to export ${exportType}. Please try again later.`,
      });
    }
  }

  /**
   * Generic export handler that executes the export stream
   */
  private async executeExport(
    res: Response,
    filenamePrefix: string,
    streamGenerator: (
      writeRow: (row: string) => Promise<void> | void,
    ) => Promise<void>,
  ): Promise<void> {
    const filename = this.generateFilename(filenamePrefix);
    this.setCsvHeaders(res, filename);
    await streamCsvResponse(res, streamGenerator);
  }

  @Get("sessions")
  @ApiOperation(EXPORT_SESSIONS_API_OPERATION)
  @ApiResponse({
    status: HttpStatus.OK,
    ...EXPORT_SESSIONS_SUCCESS_RESPONSE,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    ...EXPORT_SESSIONS_BAD_REQUEST_RESPONSE,
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    ...EXPORT_SESSIONS_INTERNAL_ERROR_RESPONSE,
  })
  @RequirePermissions("export:sessions")
  async exportSessions(
    @Query() filters: ExportSessionsDto,
    @Res() res: Response,
  ) {
    try {
      await this.executeExport(
        res,
        SESSION_EXPORT_FILENAME_PREFIX,
        (writeRow) =>
          this.exportService.exportSessionsStream(filters, writeRow),
      );
    } catch (error) {
      this.handleExportError(error, res, "sessions");
    }
  }

  @Get("students")
  @ApiOperation(EXPORT_STUDENTS_API_OPERATION)
  @ApiResponse({
    status: HttpStatus.OK,
    ...EXPORT_STUDENTS_SUCCESS_RESPONSE,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    ...EXPORT_STUDENTS_BAD_REQUEST_RESPONSE,
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    ...EXPORT_STUDENTS_INTERNAL_ERROR_RESPONSE,
  })
  @RequirePermissions("export:clients")
  async exportStudents(
    @Query() filters: ExportStudentsDto,
    @Res() res: Response,
  ) {
    try {
      await this.executeExport(
        res,
        STUDENT_EXPORT_FILENAME_PREFIX,
        (writeRow) =>
          this.exportService.exportStudentsStream(filters, writeRow),
      );
    } catch (error) {
      this.handleExportError(error, res, "students");
    }
  }
}
