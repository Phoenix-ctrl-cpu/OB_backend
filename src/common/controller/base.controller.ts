import { Response } from "express";
import { RequestMethod } from "@nestjs/common";
import { ResponseUtility } from "@utility/response.utility";
import { CustomLogger } from "@logger/custom-logger";

export abstract class BaseController {
  protected readonly logger: CustomLogger;
  constructor(className: string) {
    this.logger = CustomLogger.create(className);
  }

  protected async handleRequest<T>(
    res: Response,
    methodName: string,
    handler: () => Promise<T>,
    requestMethod: RequestMethod = RequestMethod.GET,
  ) {
    this.logger.enter(methodName);
    this.logger.debug(
      `Handling ${requestMethod} request for method: ${methodName}`,
    );

    try {
      this.logger.debug(`Executing handler for ${methodName}`);
      const result = await handler();
      this.logger.debug(`Handler completed successfully for ${methodName}`);

      const response = ResponseUtility.getResponse(result, "", requestMethod);
      this.logger.debug(`Response prepared for ${methodName}`);
      this.logger.exit(methodName);
      return res.json(response);
    } catch (error: unknown) {
      this.logger.error(
        `Error in ${methodName}: ${(error as Error).message}`,
        error,
      );
      const response = ResponseUtility.getErrorResponse(error);
      this.logger.exit(methodName);
      const statusCode =
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        (response as unknown as { error: { status_code: number } }).error
          .status_code ||
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        (requestMethod === RequestMethod.POST ? 401 : 500);

      this.logger.debug(
        `Returning error response with status code: ${statusCode}`,
      );
      return res.status(statusCode).json(response);
    }
  }
}
