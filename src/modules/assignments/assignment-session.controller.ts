import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from "@nestjs/swagger";
import {
  Controller,
  Post,
  Body,
  Get,
  Res,
  Param,
  UseGuards,
  Query,
  Patch,
  Delete,
  RequestMethod,
} from "@nestjs/common";
import { BaseController } from "@common/controller/base.controller";
import { Response } from "express";
import { AssignmentSessionService } from "./assignment-session.service";
import {
  CreateAssignmentSessionDto,
  UpdateAssignmentSessionDto,
  AssignmentSessionResponseDto,
} from "./dto/assignment-session.dto";
import {
  CREATE_ASSIGNMENT_SESSION_API_OPERATION,
  CREATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE,
  UPDATE_ASSIGNMENT_SESSION_API_OPERATION,
  UPDATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE,
  DELETE_ASSIGNMENT_SESSION_API_OPERATION,
  DELETE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_SESSION_BY_ID_API_OPERATION,
  GET_ASSIGNMENT_SESSION_BY_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_API_OPERATION,
  GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE,
  GET_MY_SESSIONS_API_OPERATION,
  GET_MY_SESSIONS_SUCCESS_RESPONSE,
  GET_SESSION_VERSION_HISTORY_API_OPERATION,
  GET_SESSION_VERSION_HISTORY_SUCCESS_RESPONSE,
} from "@swagger/assignment/assignment-session.crud.constants";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { PermissionGuard } from "@common/guards/permission.guard";
import { JwtUser } from "@common/types/jwt-user.type";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import {
  AssignmentSessionSearchPaginationDto,
  PaginatedResponseDto,
} from "@common/dto/pagination.dto";

@ApiTags("Assignment Session")
@Controller("assignment-session")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class AssignmentSessionController extends BaseController {
  constructor(
    private readonly assignmentSessionService: AssignmentSessionService,
  ) {
    super(AssignmentSessionController.name);
  }

  @Post()
  @ApiOperation(CREATE_ASSIGNMENT_SESSION_API_OPERATION)
  @ApiOkResponse(CREATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE)
  @ApiBody({ type: CreateAssignmentSessionDto })
  @RequirePermissions("session:create")
  async createAssignmentSession(
    @Res() res: Response,
    @Body() createAssignmentSessionDto: CreateAssignmentSessionDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Create assignment session request by user: ${currentUser.sub}`,
    );

    return this.handleRequest(
      res,
      "createAssignmentSession",
      () =>
        this.assignmentSessionService.createAssignmentSession(
          createAssignmentSessionDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get("my-sessions")
  @ApiOperation(GET_MY_SESSIONS_API_OPERATION)
  @ApiOkResponse({
    ...GET_MY_SESSIONS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentSessionResponseDto>,
  })
  @RequirePermissions("session:read")
  async getMySessions(
    @Res() res: Response,
    @Query() paginationDto: AssignmentSessionSearchPaginationDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Get my sessions request by tutor: ${currentUser.sub} with filters: ${JSON.stringify(paginationDto)}`,
    );

    return this.handleRequest(
      res,
      "getMySessions",
      () =>
        this.assignmentSessionService.getMySessionsPaginated(
          currentUser.sub,
          paginationDto,
        ),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_ASSIGNMENT_SESSION_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_ASSIGNMENT_SESSION_BY_ID_SUCCESS_RESPONSE)
  @RequirePermissions("session:read")
  async getAssignmentSessionById(
    @Res() res: Response,
    @Param("id") id: string,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Get assignment session request for ID: ${id} by user: ${currentUser.sub}`,
    );

    return this.handleRequest(
      res,
      "getAssignmentSessionById",
      () =>
        this.assignmentSessionService.getAssignmentSessionById(id, currentUser),
      RequestMethod.GET,
    );
  }

  @Get(":id/versions")
  @ApiOperation(GET_SESSION_VERSION_HISTORY_API_OPERATION)
  @ApiOkResponse(GET_SESSION_VERSION_HISTORY_SUCCESS_RESPONSE)
  @RequirePermissions("sessionVersion:read")
  async getSessionVersionHistory(
    @Res() res: Response,
    @Param("id") id: string,
  ) {
    this.logger.debug(`Get version history request for session ID: ${id}`);

    return this.handleRequest(
      res,
      "getSessionVersionHistory",
      () => this.assignmentSessionService.getSessionVersionHistory(id),
      RequestMethod.GET,
    );
  }

  @Patch(":id")
  @ApiOperation(UPDATE_ASSIGNMENT_SESSION_API_OPERATION)
  @ApiOkResponse(UPDATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE)
  @ApiBody({ type: UpdateAssignmentSessionDto })
  @RequirePermissions("session:update")
  async updateAssignmentSession(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateAssignmentSessionDto: UpdateAssignmentSessionDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Update assignment session request for ID: ${id} by user: ${currentUser.sub}`,
    );

    return this.handleRequest(
      res,
      "updateAssignmentSession",
      () =>
        this.assignmentSessionService.updateAssignmentSession(
          id,
          updateAssignmentSessionDto,
          currentUser,
        ),
      RequestMethod.PATCH,
    );
  }

  @Delete(":id")
  @ApiOperation(DELETE_ASSIGNMENT_SESSION_API_OPERATION)
  @ApiOkResponse(DELETE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE)
  @RequirePermissions("session:delete")
  async deleteAssignmentSession(
    @Res() res: Response,
    @Param("id") id: string,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Delete assignment session request for ID: ${id} by user: ${currentUser.sub}`,
    );

    return this.handleRequest(
      res,
      "deleteAssignmentSession",
      () =>
        this.assignmentSessionService.deleteAssignmentSession(id, currentUser),
      RequestMethod.DELETE,
    );
  }

  @Get("assignment/sessions")
  @ApiOperation(GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentSessionResponseDto>,
  })
  @RequirePermissions("session:read")
  async getAssignmentSessionsByAssignmentId(
    @Res() res: Response,
    @Query() paginationDto: AssignmentSessionSearchPaginationDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Get assignment sessions request for assignment ID: ${paginationDto.assignmentId} with filters: ${JSON.stringify(paginationDto)}`,
    );

    return this.handleRequest(
      res,
      "getAssignmentSessionsByAssignmentId",
      () =>
        this.assignmentSessionService.getAllAssignmentSessionsPaginated(
          paginationDto,
          currentUser,
        ),
      RequestMethod.GET,
    );
  }
}
