import { ApiBody } from "@nestjs/swagger";
import {
  Controller,
  Post,
  Body,
  Get,
  Res,
  Param,
  Query,
  UseGuards,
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
import { IssueService } from "./issue.service";
import {
  CREATE_ISSUE_API_OPERATION,
  CREATE_ISSUE_SUCCESS_RESPONSE,
  UPDATE_ISSUE_API_OPERATION,
  UPDATE_ISSUE_SUCCESS_RESPONSE,
  DELETE_ISSUE_API_OPERATION,
  DELETE_ISSUE_SUCCESS_RESPONSE,
  GET_ALL_ISSUES_API_OPERATION,
  GET_ALL_ISSUES_SUCCESS_RESPONSE,
  GET_ISSUE_BY_ID_API_OPERATION,
  GET_ISSUE_BY_ID_SUCCESS_RESPONSE,
  GET_ISSUES_BY_CATEGORY_API_OPERATION,
  GET_ISSUES_BY_CATEGORY_SUCCESS_RESPONSE,
  ASSIGN_ISSUE_TO_STUDENT_API_OPERATION,
  ASSIGN_ISSUE_TO_STUDENT_SUCCESS_RESPONSE,
  REMOVE_ISSUE_FROM_STUDENT_API_OPERATION,
  REMOVE_ISSUE_FROM_STUDENT_SUCCESS_RESPONSE,
  GET_STUDENT_ISSUES_API_OPERATION,
  GET_STUDENT_ISSUES_SUCCESS_RESPONSE,
  GET_ISSUE_STUDENTS_API_OPERATION,
  GET_ISSUE_STUDENTS_SUCCESS_RESPONSE,
} from "@swagger/issue/issue.crud.constants";
import {
  CreateIssueDto,
  UpdateIssueDto,
  AssignIssueToStudentDto,
  RemoveIssueFromStudentDto,
  IssueResponseDto,
} from "./dto/issue.dto";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { JwtUser } from "@common/types/jwt-user.type";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";

@ApiTags("Issue")
@Controller("issue")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class IssueController extends BaseController {
  constructor(private readonly issueService: IssueService) {
    super(IssueController.name);
  }

  @Post()
  @ApiOperation(CREATE_ISSUE_API_OPERATION)
  @ApiBody({ type: CreateIssueDto })
  @ApiOkResponse(CREATE_ISSUE_SUCCESS_RESPONSE)
  @RequirePermissions("issue:create")
  async createIssue(
    @Res() res: Response,
    @Body() createIssueDto: CreateIssueDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createIssue",
      () => this.issueService.createIssue(createIssueDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_ISSUES_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_ISSUES_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<IssueResponseDto>,
  })
  @RequirePermissions("issue:list")
  async getAllIssues(
    @Res() res: Response,
    @Query() paginationDto: BaseSearchPaginationDto,
  ) {
    return this.handleRequest(
      res,
      "getAllIssues",
      () =>
        this.issueService.getAllIssuesPaginated(
          paginationDto.page,
          paginationDto.limit,
          paginationDto.sortBy,
          paginationDto.sortOrder,
          paginationDto.searchParam,
        ),
      RequestMethod.GET,
    );
  }

  @Get("category/:categoryId")
  @ApiOperation(GET_ISSUES_BY_CATEGORY_API_OPERATION)
  @ApiOkResponse(GET_ISSUES_BY_CATEGORY_SUCCESS_RESPONSE)
  @RequirePermissions("issue:list")
  async getIssuesByCategory(
    @Res() res: Response,
    @Param("categoryId") categoryId: string,
  ) {
    return this.handleRequest(
      res,
      "getIssuesByCategory",
      () => this.issueService.getIssuesByCategory(categoryId),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_ISSUE_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_ISSUE_BY_ID_SUCCESS_RESPONSE)
  async getIssueById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getIssueById",
      () => this.issueService.getIssueById(id),
      RequestMethod.GET,
    );
  }

  @Post("update/:id")
  @ApiOperation(UPDATE_ISSUE_API_OPERATION)
  @ApiBody({ type: UpdateIssueDto })
  @ApiOkResponse(UPDATE_ISSUE_SUCCESS_RESPONSE)
  async updateIssue(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateIssueDto: UpdateIssueDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateIssue",
      () => this.issueService.updateIssue(id, updateIssueDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Post("delete/:id")
  @ApiOperation(DELETE_ISSUE_API_OPERATION)
  @ApiOkResponse(DELETE_ISSUE_SUCCESS_RESPONSE)
  @RequirePermissions("issue:delete")
  async deleteIssue(
    @Res() res: Response,
    @Param("id") id: string,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "deleteIssue",
      async () => {
        await this.issueService.deleteIssue(id, currentUser);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }

  // Student-Issue relationship endpoints
  @Post(":id/assign-student")
  @ApiOperation(ASSIGN_ISSUE_TO_STUDENT_API_OPERATION)
  @ApiBody({ type: AssignIssueToStudentDto })
  @ApiOkResponse(ASSIGN_ISSUE_TO_STUDENT_SUCCESS_RESPONSE)
  @RequirePermissions("issue:student-assign")
  async assignIssueToStudent(
    @Res() res: Response,
    @Param("id") issueId: string,
    @Body() assignIssueToStudentDto: AssignIssueToStudentDto,
  ) {
    return this.handleRequest(
      res,
      "assignIssueToStudent",
      () =>
        this.issueService.assignIssueToStudent(
          issueId,
          assignIssueToStudentDto.studentId,
        ),
      RequestMethod.POST,
    );
  }

  @Post(":id/remove-student")
  @ApiOperation(REMOVE_ISSUE_FROM_STUDENT_API_OPERATION)
  @ApiBody({ type: RemoveIssueFromStudentDto })
  @ApiOkResponse(REMOVE_ISSUE_FROM_STUDENT_SUCCESS_RESPONSE)
  @RequirePermissions("issue:student-remove")
  async removeIssueFromStudent(
    @Res() res: Response,
    @Param("id") issueId: string,
    @Body() removeIssueFromStudentDto: RemoveIssueFromStudentDto,
  ) {
    return this.handleRequest(
      res,
      "removeIssueFromStudent",
      () =>
        this.issueService.removeIssueFromStudent(
          issueId,
          removeIssueFromStudentDto.studentId,
        ),
      RequestMethod.POST,
    );
  }

  @Get("student/:studentId/issues")
  @ApiOperation(GET_STUDENT_ISSUES_API_OPERATION)
  @ApiOkResponse(GET_STUDENT_ISSUES_SUCCESS_RESPONSE)
  async getStudentIssues(
    @Res() res: Response,
    @Param("studentId") studentId: string,
  ) {
    return this.handleRequest(
      res,
      "getStudentIssues",
      () => this.issueService.getStudentIssues(studentId),
      RequestMethod.GET,
    );
  }

  @Get(":id/students")
  @ApiOperation(GET_ISSUE_STUDENTS_API_OPERATION)
  @ApiOkResponse(GET_ISSUE_STUDENTS_SUCCESS_RESPONSE)
  @RequirePermissions("issue:student-list")
  async getIssueStudents(@Res() res: Response, @Param("id") issueId: string) {
    return this.handleRequest(
      res,
      "getIssueStudents",
      () => this.issueService.getIssueStudents(issueId),
      RequestMethod.GET,
    );
  }
}
