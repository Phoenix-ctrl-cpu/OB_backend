import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  RequestMethod,
} from "@nestjs/common";
import { Response } from "express";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiQuery,
} from "@nestjs/swagger";
import {
  CREATE_PARENT_API_OPERATION,
  CREATE_PARENT_SUCCESS_RESPONSE,
  UPDATE_PARENT_API_OPERATION,
  UPDATE_PARENT_SUCCESS_RESPONSE,
  DELETE_PARENT_API_OPERATION,
  DELETE_PARENT_SUCCESS_RESPONSE,
  GET_ALL_PARENTS_API_OPERATION,
  GET_ALL_PARENTS_SUCCESS_RESPONSE,
  GET_PARENT_BY_ID_API_OPERATION,
  GET_PARENT_BY_ID_SUCCESS_RESPONSE,
  GET_PARENT_BY_EMAIL_API_OPERATION,
  GET_PARENT_BY_EMAIL_SUCCESS_RESPONSE,
  GET_PARENT_WITH_STUDENTS_API_OPERATION,
  GET_PARENT_WITH_STUDENTS_SUCCESS_RESPONSE,
} from "@swagger/parent/parent.crud.constants";
import { ParentService } from "./parent.service";
import { BaseController } from "@common/controller/base.controller";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import { JwtUser } from "@common/types/jwt-user.type";
import {
  CreateParentDto,
  UpdateParentDto,
  ParentResponseDto,
  ParentWithStudentsResponseDto,
  ParentQueryDto,
} from "./dto/parent.dto";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";

@ApiTags("Parent")
@Controller("parents")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class ParentController extends BaseController {
  constructor(private readonly parentService: ParentService) {
    super(ParentController.name);
  }

  @Post()
  @ApiOperation(CREATE_PARENT_API_OPERATION)
  @ApiQuery({
    name: "studentId",
    required: false,
    description: "Optional student ID to link with the parent",
    type: String,
  })
  @ApiResponse({
    status: 201,
    ...CREATE_PARENT_SUCCESS_RESPONSE,
    type: ParentResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:create")
  async createParent(
    @Res() res: Response,
    @Body() createParentDto: CreateParentDto,
    @Query("studentId") studentId?: string,
    @CurrentUser() currentUser?: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createParent",
      () =>
        this.parentService.createParent(
          createParentDto,
          currentUser.sub,
          studentId,
        ),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_PARENTS_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_ALL_PARENTS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<ParentResponseDto>,
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:list")
  async getAllParents(@Res() res: Response, @Query() query: ParentQueryDto) {
    return this.handleRequest(
      res,
      "getAllParents",
      () => this.parentService.getAllParentsPaginated(query),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_PARENT_BY_ID_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_PARENT_BY_ID_SUCCESS_RESPONSE,
    type: ParentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:read")
  async getParentById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getParentById",
      () => this.parentService.getParentById(id),
      RequestMethod.GET,
    );
  }

  @Get("user/:userId")
  @ApiOperation(GET_PARENT_BY_EMAIL_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_PARENT_BY_EMAIL_SUCCESS_RESPONSE,
    type: ParentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:read")
  async getParentByUserId(
    @Res() res: Response,
    @Param("userId") userId: string,
  ) {
    return this.handleRequest(
      res,
      "getParentByUserId",
      () => this.parentService.getParentById(userId),
      RequestMethod.GET,
    );
  }

  @Get(":id/with-students")
  @ApiOperation(GET_PARENT_WITH_STUDENTS_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_PARENT_WITH_STUDENTS_SUCCESS_RESPONSE,
    type: ParentWithStudentsResponseDto,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:read")
  async getParentWithStudents(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getParentWithStudents",
      () => this.parentService.getParentWithStudents(id),
      RequestMethod.GET,
    );
  }

  @Put(":id")
  @ApiOperation(UPDATE_PARENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...UPDATE_PARENT_SUCCESS_RESPONSE,
    type: ParentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:update")
  async updateParent(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateParentDto: UpdateParentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateParent",
      () =>
        this.parentService.updateParent(id, updateParentDto, currentUser.sub),
      RequestMethod.PUT,
    );
  }

  @Delete(":id")
  @ApiOperation(DELETE_PARENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...DELETE_PARENT_SUCCESS_RESPONSE,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("parent:delete")
  async deleteParent(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteParent",
      () => this.parentService.deleteParent(id),
      RequestMethod.DELETE,
    );
  }
}
