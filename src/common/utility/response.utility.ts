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
  resData: {
    data: T;
    message: string;
    status_code: number;
  };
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
    this.logger.enter(`getResponse`);

    const statusCode = this.getReqMethodTypeStatusCode(method);
    this.logger.debug(`Status code :: ${statusCode}`);
    const successResponse = {
      resData: {
        data: data,
        message: message,
        status_code: statusCode,
      },
    };
    this.logger.debug(`Response :: ${JSON.stringify(successResponse)}`);
    this.logger.exit(`getResponse`);
    return successResponse;
  }
  /**
   * this method helps to get the status-code for end user
   * @param methodType contains method type like post, get put,
   * @returns return status code
   */
  private static getReqMethodTypeStatusCode(methodType: RequestMethod): number {
    this.logger.enter(`Enter getReqMethodTypeStatusCode method`);
    let statusCode = null;
    this.logger.debug(`Method type ${methodType}`);

    if (methodType == RequestMethod.GET) {
      statusCode = HttpStatus.OK;
    } else if (methodType == RequestMethod.POST) {
      statusCode = HttpStatus.CREATED;
    } else if (methodType == RequestMethod.PUT) {
      statusCode = HttpStatus.ACCEPTED;
    } else {
      statusCode = HttpStatus.OK;
    }
    this.logger.exit(`End getReqMethodTypeStatusCode method`);
    return statusCode as number;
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
