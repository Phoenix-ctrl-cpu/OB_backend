import { ApiBody } from "@nestjs/swagger";
import {
  Controller,
  Post,
  Body,
  Get,
  Res,
  Param,
  UseGuards,
  Query,
} from "@nestjs/common";
import { RequestMethod } from "@nestjs/common";
import { BaseController } from "@common/controller/base.controller";
import { Response } from "express";
import {
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from "@nestjs/swagger";
import { EmailService } from "./email.service";
import {
  CREATE_EMAIL_API_OPERATION,
  CREATE_EMAIL_SUCCESS_RESPONSE,
  UPDATE_EMAIL_API_OPERATION,
  UPDATE_EMAIL_SUCCESS_RESPONSE,
  DELETE_EMAIL_API_OPERATION,
  DELETE_EMAIL_SUCCESS_RESPONSE,
  GET_ALL_EMAILS_API_OPERATION,
  GET_ALL_EMAILS_SUCCESS_RESPONSE,
  GET_EMAIL_BY_ID_API_OPERATION,
  GET_EMAIL_BY_ID_SUCCESS_RESPONSE,
  SUBMIT_HAVING_TROUBLE_FORM_API_OPERATION,
  SUBMIT_HAVING_TROUBLE_FORM_SUCCESS_RESPONSE,
} from "@swagger/email/email.crud.constants";
import {
  CreateEmailDto,
  UpdateEmailDto,
  EmailResponseDto,
  HavingTroubleFormDto,
  HavingTroubleFormResponseDto,
} from "./dto/email.dto";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { JwtUser } from "@common/types/jwt-user.type";
import { CurrentUser } from "@common/decorators/current-user.decorator";

@ApiTags("Email")
@Controller("email")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class EmailController extends BaseController {
  constructor(private readonly emailService: EmailService) {
    super(EmailController.name);
  }

  @Post()
  @ApiOperation(CREATE_EMAIL_API_OPERATION)
  @ApiBody({ type: CreateEmailDto })
  @ApiOkResponse(CREATE_EMAIL_SUCCESS_RESPONSE)
  async createEmail(
    @Res() res: Response,
    @Body() createEmailDto: CreateEmailDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createEmail",
      () => this.emailService.createEmail(createEmailDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_EMAILS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_EMAILS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<EmailResponseDto>,
  })
  @RequirePermissions("email:list")
  async getAllEmails(
    @Res() res: Response,
    @Query() paginationDto: BaseSearchPaginationDto,
  ) {
    return this.handleRequest(
      res,
      "getAllEmails",
      () =>
        this.emailService.getAllEmailsPaginated(
          paginationDto.page,
          paginationDto.limit,
          paginationDto.sortBy,
          paginationDto.sortOrder,
          paginationDto.searchParam,
        ),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_EMAIL_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_EMAIL_BY_ID_SUCCESS_RESPONSE)
  @RequirePermissions("email:read")
  async getEmailById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getEmailById",
      () => this.emailService.getEmailById(id),
      RequestMethod.GET,
    );
  }

  @Post("update/:id")
  @ApiOperation(UPDATE_EMAIL_API_OPERATION)
  @ApiBody({ type: UpdateEmailDto })
  @ApiOkResponse(UPDATE_EMAIL_SUCCESS_RESPONSE)
  @RequirePermissions("email:update")
  async updateEmail(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateEmailDto: UpdateEmailDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateEmail",
      () => this.emailService.updateEmail(id, updateEmailDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Post("delete/:id")
  @ApiOperation(DELETE_EMAIL_API_OPERATION)
  @ApiOkResponse(DELETE_EMAIL_SUCCESS_RESPONSE)
  @RequirePermissions("email:delete")
  async deleteEmail(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteEmail",
      async () => {
        await this.emailService.deleteEmail(id);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }
}

// Separate controller for public endpoints that only require API key authentication
@ApiTags("Public Email")
@Controller("public/email")
@ApiSecurity("apiSecretKey")
export class PublicEmailController extends BaseController {
  constructor(private readonly emailService: EmailService) {
    super(PublicEmailController.name);
  }

  @Post("having-trouble")
  @ApiOperation(SUBMIT_HAVING_TROUBLE_FORM_API_OPERATION)
  @ApiBody({ type: HavingTroubleFormDto })
  @ApiOkResponse({
    ...SUBMIT_HAVING_TROUBLE_FORM_SUCCESS_RESPONSE,
    type: HavingTroubleFormResponseDto,
  })
  async submitHavingTroubleForm(
    @Res() res: Response,
    @Body() havingTroubleFormDto: HavingTroubleFormDto,
  ) {
    return this.handleRequest(
      res,
      "submitHavingTroubleForm",
      () => this.emailService.submitHavingTroubleForm(havingTroubleFormDto),
      RequestMethod.POST,
    );
  }
}
