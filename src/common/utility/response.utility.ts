import { HttpStatus, RequestMethod } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import {
  CustomException,
  ExceptionSource,
} from "@exception/custom-exception.types";

/**
 * Interface for API success response
 */
export interface ApiResponse<T> {
  data: T;
  message: string;
  status_code: number;
}

/**
 * Interface for API error response
 */
export interface ApiErrorResponse {
  error: {
    status_code: number;
    code: string;
    message: string;
    org_exp_message: string;
    source?: ExceptionSource;
  };
}

/**
 * This class helps to contains all common useful method which we can used to return success and error response
 */
export class ResponseUtility {
  /**
   * This static logger variable holds logger object that import from custom logger.
   */
  private static readonly logger = CustomLogger.create(ResponseUtility.name);

  /**
   * This method help to populate final response for end user
   * @param data contains user define response
   * @param message contains message string
   * @param method contains request method type
   * @returns json response to the user
   */
  public static getResponse<T>(
    data: T,
    message: string,
    method: RequestMethod,
  ): ApiResponse<T> {
    const statusCode = this.getReqMethodTypeStatusCode(method);
    const successResponse = {
      data: data,
      message: message,
      status_code: statusCode,
    };
    this.logger.exit(`getResponse`);
    return successResponse;
  }
  /**
   * this method helps to get the status-code for end user
   * @param methodType contains method type like post, get put,
   * @returns return status code
   */
  private static getReqMethodTypeStatusCode(methodType: RequestMethod): number {
    if (methodType == RequestMethod.GET) {
      return HttpStatus.OK;
    } else if (methodType == RequestMethod.POST) {
      return HttpStatus.CREATED;
    } else if (methodType == RequestMethod.PUT) {
      return HttpStatus.ACCEPTED;
    } else {
      return HttpStatus.OK;
    }
  }
  /**
   * This method helps to populate error response for end user.
   * @param error contains error object
   * @returns error response for end user
   */
  public static getErrorResponse(error: unknown): ApiErrorResponse {
    this.logger.enter(`Enter getErrorResponse method`);
    const errorResponse = {
      error: {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        status_code: (error as CustomException).statusCode,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        code: (error as CustomException).errorCode,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        message: (error as CustomException).errorMessage,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        org_exp_message:
          (error as CustomException).originalMessage ||
          (error as CustomException).message,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        source: (error as CustomException).source,
      },
    };
    this.logger.debug(`JSON Error response:: ${JSON.stringify(errorResponse)}`);
    this.logger.exit(`End getErrorResponse method`);
    return errorResponse;
  }
}
