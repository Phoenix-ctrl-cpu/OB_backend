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
  RequestMethod,
} from "@nestjs/common";
import { BaseController } from "@common/controller/base.controller";
import { Response } from "express";
import { AssignmentService } from "./assignment.service";
import { AssignmentSubject } from "./entities/assignment-subject.entity";
import {
  CreateAssignmentDto,
  UpdateAssignmentDto,
  CreateAssignmentStudentDto,
  UpdateAssignmentStudentDto,
  CreateAssignmentSubjectDto,
  UpdateAssignmentSubjectDto,
  AssignmentResponseDto,
  UpdateAssignmentStudentStatusDto,
  AssignmentWithStudentsAndParentsResponseDto,
} from "./dto/assignment.dto";
import {
  CREATE_ASSIGNMENT_API_OPERATION,
  CREATE_ASSIGNMENT_SUCCESS_RESPONSE,
  UPDATE_ASSIGNMENT_API_OPERATION,
  UPDATE_ASSIGNMENT_SUCCESS_RESPONSE,
  DELETE_ASSIGNMENT_API_OPERATION,
  DELETE_ASSIGNMENT_SUCCESS_RESPONSE,
  ADD_STUDENT_TO_ASSIGNMENT_API_OPERATION,
  ADD_STUDENT_TO_ASSIGNMENT_SUCCESS_RESPONSE,
  UPDATE_ASSIGNMENT_STUDENT_API_OPERATION,
  UPDATE_ASSIGNMENT_STUDENT_SUCCESS_RESPONSE,
  REMOVE_STUDENT_FROM_ASSIGNMENT_API_OPERATION,
  REMOVE_STUDENT_FROM_ASSIGNMENT_SUCCESS_RESPONSE,
  ADD_SUBJECT_TO_ASSIGNMENT_API_OPERATION,
  ADD_SUBJECT_TO_ASSIGNMENT_SUCCESS_RESPONSE,
  UPDATE_ASSIGNMENT_SUBJECT_API_OPERATION,
  UPDATE_ASSIGNMENT_SUBJECT_SUCCESS_RESPONSE,
  REMOVE_SUBJECT_FROM_ASSIGNMENT_API_OPERATION,
  REMOVE_SUBJECT_FROM_ASSIGNMENT_SUCCESS_RESPONSE,
  GET_ALL_ASSIGNMENTS_API_OPERATION,
  GET_ALL_ASSIGNMENTS_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_BY_ID_API_OPERATION,
  GET_ASSIGNMENT_BY_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENTS_BY_TUTOR_ID_API_OPERATION,
  GET_ASSIGNMENTS_BY_TUTOR_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_API_OPERATION,
  GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENTS_BY_STATUS_API_OPERATION,
  GET_ASSIGNMENTS_BY_STATUS_SUCCESS_RESPONSE,
  GET_ALL_ASSIGNMENT_STUDENTS_API_OPERATION,
  GET_ALL_ASSIGNMENT_STUDENTS_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_STUDENT_BY_ID_API_OPERATION,
  GET_ASSIGNMENT_STUDENT_BY_ID_SUCCESS_RESPONSE,
  GET_STUDENTS_BY_ASSIGNMENT_ID_API_OPERATION,
  GET_STUDENTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENTS_BY_STUDENT_ID_API_OPERATION,
  GET_ASSIGNMENTS_BY_STUDENT_ID_SUCCESS_RESPONSE,
  GET_ALL_ASSIGNMENT_SUBJECTS_API_OPERATION,
  GET_ALL_ASSIGNMENT_SUBJECTS_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_SUBJECT_BY_ID_API_OPERATION,
  GET_ASSIGNMENT_SUBJECT_BY_ID_SUCCESS_RESPONSE,
  GET_SUBJECTS_BY_ASSIGNMENT_ID_API_OPERATION,
  GET_SUBJECTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE,
  GET_ASSIGNMENTS_BY_SUBJECT_ID_API_OPERATION,
  GET_ASSIGNMENTS_BY_SUBJECT_ID_SUCCESS_RESPONSE,
  TOGGLE_ASSIGNMENT_STATUS_API_OPERATION,
  TOGGLE_ASSIGNMENT_STATUS_SUCCESS_RESPONSE,
  GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_API_OPERATION,
  GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_SUCCESS_RESPONSE,
} from "@swagger/assignment/assignment.crud.constants";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { PermissionGuard } from "@common/guards/permission.guard";
import { JwtUser } from "@common/types/jwt-user.type";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import {
  AssignmentSearchPaginationDto,
  PaginatedResponseDto,
} from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@ApiTags("Assignment")
@Controller("assignment")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class AssignmentController extends BaseController {
  constructor(private readonly assignmentService: AssignmentService) {
    super(AssignmentController.name);
  }

  // Assignment endpoints
  @Post()
  @ApiOperation(CREATE_ASSIGNMENT_API_OPERATION)
  @ApiBody({ type: CreateAssignmentDto })
  @ApiOkResponse({
    ...CREATE_ASSIGNMENT_SUCCESS_RESPONSE,
    type: AssignmentResponseDto,
  })
  @RequirePermissions("assignment:create")
  async createAssignment(
    @Res() res: Response,
    @Body() createAssignmentDto: CreateAssignmentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createAssignment",
      () =>
        this.assignmentService.createAssignment(
          createAssignmentDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_ASSIGNMENTS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_ASSIGNMENTS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentResponseDto>,
  })
  @RequirePermissions("assignment:list")
  async getAllAssignments(
    @Res() res: Response,
    @Query() paginationDto: AssignmentSearchPaginationDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Assignment listing request with filters: ${JSON.stringify({
        page: paginationDto.page,
        limit: paginationDto.limit,
        sortBy: paginationDto.sortBy,
        sortOrder: paginationDto.sortOrder,
        searchParam: paginationDto.searchParam || "none",
        status: paginationDto.status || "none",
        createdFrom: paginationDto.createdFrom || "none",
        createdTo: paginationDto.createdTo || "none",
      })}`,
    );

    return this.handleRequest(
      res,
      "getAllAssignments",
      () =>
        this.assignmentService.getAllAssignmentsPaginated(
          paginationDto,
          currentUser,
        ),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_ASSIGNMENT_BY_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENT_BY_ID_SUCCESS_RESPONSE,
    type: AssignmentResponseDto,
  })
  @RequirePermissions("assignment:read")
  async getAssignmentById(
    @Res() res: Response,
    @Param("id") id: string,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentById",
      () => this.assignmentService.getAssignmentById(id, currentUser),
      RequestMethod.GET,
    );
  }

  @Get(":id/with-students-and-parents")
  @ApiOperation(GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_SUCCESS_RESPONSE,
    type: AssignmentWithStudentsAndParentsResponseDto,
  })
  @RequirePermissions("assignment:read-student-parent")
  async getAssignmentWithStudentsAndParents(
    @Res() res: Response,
    @Param("id") id: string,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentWithStudentsAndParents",
      () =>
        this.assignmentService.getAssignmentWithStudentsAndParents(
          id,
          currentUser,
        ),
      RequestMethod.GET,
    );
  }

  @Post("update/:id")
  @ApiOperation(UPDATE_ASSIGNMENT_API_OPERATION)
  @ApiBody({ type: UpdateAssignmentDto })
  @ApiOkResponse({
    ...UPDATE_ASSIGNMENT_SUCCESS_RESPONSE,
    type: AssignmentResponseDto,
  })
  @RequirePermissions("assignment:update")
  async updateAssignment(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateAssignmentDto: UpdateAssignmentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateAssignment",
      () =>
        this.assignmentService.updateAssignment(
          id,
          updateAssignmentDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Post("delete/:id")
  @ApiOperation(DELETE_ASSIGNMENT_API_OPERATION)
  @ApiOkResponse(DELETE_ASSIGNMENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:delete")
  async deleteAssignment(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteAssignment",
      async () => {
        await this.assignmentService.deleteAssignment(id);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }

  @Get("tutor/me")
  @ApiOperation(GET_ASSIGNMENTS_BY_TUTOR_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENTS_BY_TUTOR_ID_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentResponseDto>,
  })
  @RequirePermissions("assignment:read")
  async getAssignmentsByTutorId(
    @Res() res: Response,
    @CurrentUser() currentUser: JwtUser,
    @Query() paginationDto: AssignmentSearchPaginationDto,
  ) {
    const tutorId = currentUser.sub;

    // Sanitize pagination inputs
    const pageNum = Math.max(
      1,
      Number(paginationDto.page) || PaginationConfig.DEFAULT_PAGE,
    );
    const rawLimit =
      Number(paginationDto.limit) || PaginationConfig.DEFAULT_LIMIT;
    const limitNum = Math.min(
      Math.max(1, rawLimit),
      PaginationConfig.MAX_LIMIT,
    ); // cap to 100 to avoid abuse

    const sortBy = paginationDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = paginationDto.sortOrder === "DESC" ? "DESC" : "ASC";

    this.logger.debug(
      `Assignment listing by tutor ID request with filters: ${JSON.stringify({
        tutorId,
        page: pageNum,
        limit: limitNum,
        sortBy,
        sortOrder,
        searchParam: paginationDto.searchParam || "none",
        createdFrom: paginationDto.createdFrom || "none",
        createdTo: paginationDto.createdTo || "none",
      })}`,
    );

    return this.handleRequest(
      res,
      "getAssignmentsByTutorId",
      (): Promise<PaginatedResponseDto<AssignmentResponseDto>> =>
        this.assignmentService.getAssignmentsByTutorIdPaginated(
          tutorId,
          paginationDto,
          currentUser,
        ),
      RequestMethod.GET,
    );
  }

  @Get("tutor/:tutorId")
  @ApiOperation(GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentResponseDto>,
  })
  @RequirePermissions("assignment:read")
  async getAssignmentsBySpecificTutorId(
    @Res() res: Response,
    @CurrentUser() currentUser: JwtUser,
    @Param("tutorId") tutorId: string,
    @Query() paginationDto: AssignmentSearchPaginationDto,
  ) {
    // Sanitize pagination inputs
    const pageNum = Math.max(
      1,
      Number(paginationDto.page) || PaginationConfig.DEFAULT_PAGE,
    );
    const rawLimit =
      Number(paginationDto.limit) || PaginationConfig.DEFAULT_LIMIT;
    const limitNum = Math.min(
      Math.max(1, rawLimit),
      PaginationConfig.MAX_LIMIT,
    );

    // Validate and sanitize sorting
    const allowedSortFields = ["createdAt", "updatedAt", "title", "status"]; // keep in sync with repository
    const requestedSortBy =
      paginationDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortBy = allowedSortFields.includes(requestedSortBy)
      ? requestedSortBy
      : PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = paginationDto.sortOrder === "DESC" ? "DESC" : "ASC";

    this.logger.debug(
      `Assignment listing by specific tutor ID request with filters: ${JSON.stringify(
        {
          tutorId,
          page: pageNum,
          limit: limitNum,
          sortBy,
          sortOrder,
          searchParam: paginationDto.searchParam || "none",
          createdFrom: paginationDto.createdFrom || "none",
          createdTo: paginationDto.createdTo || "none",
        },
      )}`,
    );

    return this.handleRequest(
      res,
      "getAssignmentsBySpecificTutorId",
      (): Promise<PaginatedResponseDto<AssignmentResponseDto>> =>
        this.assignmentService.getAssignmentsByTutorIdPaginated(
          tutorId,
          {
            ...paginationDto,
            page: pageNum,
            limit: limitNum,
            sortBy,
            sortOrder,
          },
          currentUser,
        ),
      RequestMethod.GET,
    );
  }

  @Get("status/:status")
  @ApiOperation(GET_ASSIGNMENTS_BY_STATUS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENTS_BY_STATUS_SUCCESS_RESPONSE,
    type: [AssignmentResponseDto],
  })
  @RequirePermissions("assignment:read")
  async getAssignmentsByStatus(
    @Res() res: Response,
    @Param("status") status: string,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentsByStatus",
      () => this.assignmentService.getAssignmentsByStatus(status),
      RequestMethod.GET,
    );
  }

  // Assignment Student endpoints
  @Post("student")
  @ApiOperation(ADD_STUDENT_TO_ASSIGNMENT_API_OPERATION)
  @ApiBody({ type: CreateAssignmentStudentDto })
  @ApiOkResponse(ADD_STUDENT_TO_ASSIGNMENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:create")
  async addStudentToAssignment(
    @Res() res: Response,
    @Body() createAssignmentStudentDto: CreateAssignmentStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "addStudentToAssignment",
      () =>
        this.assignmentService.addStudentToAssignment(
          createAssignmentStudentDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get("student/all")
  @ApiOperation(GET_ALL_ASSIGNMENT_STUDENTS_API_OPERATION)
  @ApiOkResponse(GET_ALL_ASSIGNMENT_STUDENTS_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getAllAssignmentStudents(@Res() res: Response) {
    return this.handleRequest(
      res,
      "getAllAssignmentStudents",
      () => this.assignmentService.getAllAssignmentStudents(),
      RequestMethod.GET,
    );
  }

  @Get("student/:id")
  @ApiOperation(GET_ASSIGNMENT_STUDENT_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_ASSIGNMENT_STUDENT_BY_ID_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getAssignmentStudentById(
    @Res() res: Response,
    @Param("id") id: string,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentStudentById",
      () => this.assignmentService.getAssignmentStudentById(id),
      RequestMethod.GET,
    );
  }

  @Post("student/update/:id")
  @ApiOperation(UPDATE_ASSIGNMENT_STUDENT_API_OPERATION)
  @ApiBody({ type: UpdateAssignmentStudentDto })
  @ApiOkResponse(UPDATE_ASSIGNMENT_STUDENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:update")
  async updateAssignmentStudent(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateAssignmentStudentDto: UpdateAssignmentStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateAssignmentStudent",
      () =>
        this.assignmentService.updateAssignmentStudent(
          id,
          updateAssignmentStudentDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Post("student/delete/:id")
  @ApiOperation(REMOVE_STUDENT_FROM_ASSIGNMENT_API_OPERATION)
  @ApiOkResponse(REMOVE_STUDENT_FROM_ASSIGNMENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:delete")
  async removeStudentFromAssignment(
    @Res() res: Response,
    @Param("id") id: string,
  ) {
    return this.handleRequest(
      res,
      "removeStudentFromAssignment",
      async () => {
        await this.assignmentService.removeStudentFromAssignment(id);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }

  @Get(":assignmentId/students")
  @ApiOperation(GET_STUDENTS_BY_ASSIGNMENT_ID_API_OPERATION)
  @ApiOkResponse(GET_STUDENTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getStudentsByAssignmentId(
    @Res() res: Response,
    @Param("assignmentId") assignmentId: string,
  ) {
    return this.handleRequest(
      res,
      "getStudentsByAssignmentId",
      () => this.assignmentService.getStudentsByAssignmentId(assignmentId),
      RequestMethod.GET,
    );
  }

  @Get("student/:studentId/assignments")
  @ApiOperation(GET_ASSIGNMENTS_BY_STUDENT_ID_API_OPERATION)
  @ApiOkResponse(GET_ASSIGNMENTS_BY_STUDENT_ID_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getAssignmentsByStudentId(
    @Res() res: Response,
    @Param("studentId") studentId: string,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentsByStudentId",
      () => this.assignmentService.getAssignmentsByStudentId(studentId),
      RequestMethod.GET,
    );
  }

  // Assignment Subject endpoints
  @Post("subject")
  @ApiOperation(ADD_SUBJECT_TO_ASSIGNMENT_API_OPERATION)
  @ApiBody({ type: CreateAssignmentSubjectDto })
  @ApiOkResponse(ADD_SUBJECT_TO_ASSIGNMENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:create")
  async addSubjectToAssignment(
    @Res() res: Response,
    @Body() createAssignmentSubjectDto: CreateAssignmentSubjectDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "addSubjectToAssignment",
      () =>
        this.assignmentService.addSubjectToAssignment(
          createAssignmentSubjectDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get("subject/all")
  @ApiOperation(GET_ALL_ASSIGNMENT_SUBJECTS_API_OPERATION)
  @ApiOkResponse(GET_ALL_ASSIGNMENT_SUBJECTS_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getAllAssignmentSubjects(@Res() res: Response) {
    return this.handleRequest(
      res,
      "getAllAssignmentSubjects",
      () => this.assignmentService.getAllAssignmentSubjects(),
      RequestMethod.GET,
    );
  }

  @Get("subject/:id")
  @ApiOperation(GET_ASSIGNMENT_SUBJECT_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_ASSIGNMENT_SUBJECT_BY_ID_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getAssignmentSubjectById(
    @Res() res: Response,
    @Param("id") id: string,
  ) {
    return this.handleRequest(
      res,
      "getAssignmentSubjectById",
      () => this.assignmentService.getAssignmentSubjectById(id),
      RequestMethod.GET,
    );
  }

  @Post("subject/update/:id")
  @ApiOperation(UPDATE_ASSIGNMENT_SUBJECT_API_OPERATION)
  @ApiBody({ type: UpdateAssignmentSubjectDto })
  @ApiOkResponse(UPDATE_ASSIGNMENT_SUBJECT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:update")
  async updateAssignmentSubject(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateAssignmentSubjectDto: UpdateAssignmentSubjectDto,
  ) {
    return this.handleRequest(
      res,
      "updateAssignmentSubject",
      () =>
        this.assignmentService.updateAssignmentSubject(
          id,
          updateAssignmentSubjectDto,
        ),
      RequestMethod.POST,
    );
  }

  @Post("subject/delete/:id")
  @ApiOperation(REMOVE_SUBJECT_FROM_ASSIGNMENT_API_OPERATION)
  @ApiOkResponse(REMOVE_SUBJECT_FROM_ASSIGNMENT_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:delete")
  async removeSubjectFromAssignment(
    @Res() res: Response,
    @Param("id") id: string,
  ) {
    return this.handleRequest(
      res,
      "removeSubjectFromAssignment",
      async () => {
        await this.assignmentService.removeSubjectFromAssignment(id);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }

  @Get(":assignmentId/subjects")
  @ApiOperation(GET_SUBJECTS_BY_ASSIGNMENT_ID_API_OPERATION)
  @ApiOkResponse(GET_SUBJECTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:read")
  async getSubjectsByAssignmentId(
    @Res() res: Response,
    @Param("assignmentId") assignmentId: string,
  ) {
    return this.handleRequest(
      res,
      "getSubjectsByAssignmentId",
      () => this.assignmentService.getSubjectsByAssignmentId(assignmentId),
      RequestMethod.GET,
    );
  }

  @Get("subject/:subjectId/assignments")
  @ApiOperation(GET_ASSIGNMENTS_BY_SUBJECT_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_ASSIGNMENTS_BY_SUBJECT_ID_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<AssignmentSubject>,
  })
  @RequirePermissions("assignment:read")
  async getAssignmentsBySubjectId(
    @Res() res: Response,
    @Param("subjectId") subjectId: string,
    @Query() paginationDto: AssignmentSearchPaginationDto,
  ) {
    this.logger.debug(
      `Get assignments by subject ID request with filters:::: ${JSON.stringify({
        subjectId,
        page: paginationDto.page,
        limit: paginationDto.limit,
        sortBy: paginationDto.sortBy,
        sortOrder: paginationDto.sortOrder,
        searchParam: paginationDto.searchParam || "none",
        status: paginationDto.status || "none",
        createdFrom: paginationDto.createdFrom || "none",
        createdTo: paginationDto.createdTo || "none",
      })}`,
    );

    return this.handleRequest(
      res,
      "getAssignmentsBySubjectId",
      () =>
        this.assignmentService.getAssignmentsBySubjectId(
          subjectId,
          paginationDto,
        ),
      RequestMethod.GET,
    );
  }

  @Patch(":id/toggle-status")
  @ApiOperation(TOGGLE_ASSIGNMENT_STATUS_API_OPERATION)
  @ApiOkResponse(TOGGLE_ASSIGNMENT_STATUS_SUCCESS_RESPONSE)
  @RequirePermissions("assignment:update")
  async toggleAssignmentStatus(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateAssignmentStudentStatusDto: UpdateAssignmentStudentStatusDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    this.logger.debug(
      `Toggle assignment status request for ID: ${id} by user: ${currentUser.sub}`,
    );

    return this.handleRequest(
      res,
      "toggleAssignmentStatus",
      () =>
        this.assignmentService.toggleAssignmentStatus(
          id,
          updateAssignmentStudentStatusDto,
          currentUser,
        ),
      RequestMethod.PATCH,
    );
  }
}
