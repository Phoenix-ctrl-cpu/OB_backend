import { Controller, Get, Res, Param } from "@nestjs/common";
import { RequestMethod } from "@nestjs/common";
import { BaseController } from "src/common/controller/base.controller";
import { Response } from "express";
import {
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from "@nestjs/swagger";
import { UserDetailsService } from "./user-details.service";
import {
  GET_USER_DETAILS_BY_USER_ID_API_OPERATION,
  GET_USER_DETAILS_BY_USER_ID_SUCCESS_RESPONSE,
} from "src/common/swagger/constants/user-details/user-details.crud.constants";
import { UserDetailsResponseDto } from "./dto/user-details.dto";

@ApiTags("User Details")
@Controller("user-details")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
export class UserDetailsController extends BaseController {
  constructor(private readonly userDetailsService: UserDetailsService) {
    super(UserDetailsController.name);
  }

  @Get("user/:userId")
  @ApiOperation(GET_USER_DETAILS_BY_USER_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_USER_DETAILS_BY_USER_ID_SUCCESS_RESPONSE,
    type: UserDetailsResponseDto,
  })
  async getUserDetailsByUserId(
    @Res() res: Response,
    @Param("userId") userId: string,
  ) {
    return this.handleRequest(
      res,
      "getUserDetailsByUserId",
      () => this.userDetailsService.getUserDetailsByUserId(userId),
      RequestMethod.GET,
    );
  }
}
