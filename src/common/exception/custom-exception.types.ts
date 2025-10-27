/**
 * Custom exception types to replace NRF library dependencies
 */

export interface AppError {
  errorCode: string;
  statusCode: number;
  errorMessage: string;
}

export interface ExceptionSource {
  className: string;
  methodName: string;
  SEPARATOR?: string;
}

export class CustomAppError implements AppError {
  constructor(
    public errorCode: string,
    public statusCode: number,
    public errorMessage: string,
  ) {}
}

export class CustomExceptionSource implements ExceptionSource {
  public SEPARATOR = ".";

  constructor(
    public className: string,
    public methodName: string,
  ) {}
}

export class CustomException extends Error {
  public errorCode: string;
  public statusCode: number;
  public errorMessage: string;
  public originalMessage?: string;
  public source: ExceptionSource | null;
  public cause?: unknown;

  constructor(
    error: AppError,
    source: ExceptionSource | null = null,
    cause?: unknown,
  ) {
    super(error.errorMessage);
    this.name = "CustomException";
    this.errorCode = error.errorCode;
    this.statusCode = error.statusCode;
    this.errorMessage = error.errorMessage;
    this.originalMessage = cause instanceof Error ? cause.message : undefined;
    this.source = source;
    this.cause = cause;

    // Maintain proper prototype chain
    Object.setPrototypeOf(this, CustomException.prototype);
  }
}
