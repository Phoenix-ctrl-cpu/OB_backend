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
} from "@nestjs/swagger";
import {
  CREATE_STUDENT_API_OPERATION,
  CREATE_STUDENT_SUCCESS_RESPONSE,
  UPDATE_STUDENT_API_OPERATION,
  UPDATE_STUDENT_SUCCESS_RESPONSE,
  DELETE_STUDENT_API_OPERATION,
  DELETE_STUDENT_SUCCESS_RESPONSE,
  GET_ALL_STUDENTS_API_OPERATION,
  GET_ALL_STUDENTS_SUCCESS_RESPONSE,
  GET_STUDENT_BY_ID_API_OPERATION,
  GET_STUDENT_BY_ID_SUCCESS_RESPONSE,
  GET_STUDENT_BY_EMAIL_API_OPERATION,
  GET_STUDENT_BY_EMAIL_SUCCESS_RESPONSE,
} from "@swagger/student/student.crud.constants";
import {
  ASSIGN_PARENT_TO_STUDENT_API_OPERATION,
  ASSIGN_PARENT_TO_STUDENT_SUCCESS_RESPONSE,
  ASSIGN_PARENT_TO_STUDENT_V1_API_OPERATION,
  ASSIGN_PARENT_TO_STUDENT_V1_SUCCESS_RESPONSE,
  ASSIGN_SINGLE_PARENT_TO_STUDENT_API_OPERATION,
  ASSIGN_SINGLE_PARENT_TO_STUDENT_SUCCESS_RESPONSE,
  REMOVE_PARENT_FROM_STUDENT_API_OPERATION,
  REMOVE_PARENT_FROM_STUDENT_SUCCESS_RESPONSE,
  GET_PARENTS_BY_STUDENT_API_OPERATION,
  GET_PARENTS_BY_STUDENT_SUCCESS_RESPONSE,
  GET_STUDENTS_BY_PARENT_API_OPERATION,
  GET_STUDENTS_BY_PARENT_SUCCESS_RESPONSE,
  GET_ALL_STUDENT_PARENT_RELATIONSHIPS_API_OPERATION,
  GET_ALL_STUDENT_PARENT_RELATIONSHIPS_SUCCESS_RESPONSE,
  GET_STUDENTS_WITH_PARENTS_API_OPERATION,
  GET_STUDENTS_WITH_PARENTS_SUCCESS_RESPONSE,
} from "@swagger/student/student-parent.crud.constants";
import { StudentService } from "./student.service";
import { BaseController } from "@common/controller/base.controller";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import { JwtUser } from "@common/types/jwt-user.type";
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentResponseDto,
  StudentQueryDto,
} from "./dto/student.dto";
import {
  AssignParentToStudentDto,
  AssignSingleParentToStudentDto,
  AssignParentsToStudentResponseDto,
  StudentParentResponseDto,
  StudentParentListResponseDto,
  ParentListResponseDto,
  StudentParentQueryDto,
  ParentsByStudentQueryDto,
  StudentsByParentQueryDto,
  StudentsWithParentsQueryDto,
  StudentsWithParentsListResponseDto,
} from "./dto/student-parent.dto";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";

@ApiTags("Student")
@Controller("students")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class StudentController extends BaseController {
  constructor(private readonly studentService: StudentService) {
    super(StudentController.name);
  }

  @Post()
  @ApiOperation(CREATE_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 201,
    ...CREATE_STUDENT_SUCCESS_RESPONSE,
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:create")
  async createStudent(
    @Res() res: Response,
    @Body() createStudentDto: CreateStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createStudent",
      () =>
        this.studentService.createStudent(createStudentDto, currentUser.sub),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_STUDENTS_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_ALL_STUDENTS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<StudentResponseDto>,
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:list")
  async getAllStudents(@Res() res: Response, @Query() query: StudentQueryDto) {
    return this.handleRequest(
      res,
      "getAllStudents",
      () => this.studentService.getAllStudentsPaginated(query),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_STUDENT_BY_ID_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_STUDENT_BY_ID_SUCCESS_RESPONSE,
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getStudentById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getStudentById",
      () => this.studentService.getStudentById(id),
      RequestMethod.GET,
    );
  }

  @Get("user/:userId")
  @ApiOperation(GET_STUDENT_BY_EMAIL_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_STUDENT_BY_EMAIL_SUCCESS_RESPONSE,
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getStudentByUserId(
    @Res() res: Response,
    @Param("userId") userId: string,
  ) {
    return this.handleRequest(
      res,
      "getStudentByUserId",
      () => this.studentService.getStudentById(userId),
      RequestMethod.GET,
    );
  }

  @Put(":id")
  @ApiOperation(UPDATE_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...UPDATE_STUDENT_SUCCESS_RESPONSE,
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:update")
  async updateStudent(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateStudentDto: UpdateStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateStudent",
      () =>
        this.studentService.updateStudent(
          id,
          updateStudentDto,
          currentUser.sub,
        ),
      RequestMethod.PUT,
    );
  }

  @Delete(":id")
  @ApiOperation(DELETE_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...DELETE_STUDENT_SUCCESS_RESPONSE,
  })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:delete")
  async deleteStudent(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteStudent",
      () => this.studentService.deleteStudent(id),
      RequestMethod.DELETE,
    );
  }

  // Student-Parent relationship endpoints
  // DEPRICATED API
  @Post(":id/assign-parent/depricated")
  @ApiOperation(ASSIGN_PARENT_TO_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 201,
    ...ASSIGN_PARENT_TO_STUDENT_SUCCESS_RESPONSE,
    type: AssignParentsToStudentResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 404, description: "Student or Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:update")
  async assignParentToStudent(
    @Res() res: Response,
    @Param("id") studentId: string,
    @Body() assignParentDto: AssignParentToStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "assignParentToStudent",
      () =>
        this.studentService.assignParentToStudent(
          studentId,
          assignParentDto,
          currentUser.sub,
        ),
      RequestMethod.POST,
    );
  }

  @Post(":id/assign-parent")
  @ApiOperation(ASSIGN_PARENT_TO_STUDENT_V1_API_OPERATION)
  @ApiResponse({
    status: 201,
    ...ASSIGN_PARENT_TO_STUDENT_V1_SUCCESS_RESPONSE,
    type: AssignParentsToStudentResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 404, description: "Student or Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:update")
  async assignParentToStudentV1(
    @Res() res: Response,
    @Param("id") studentId: string,
    @Body() assignParentDto: AssignParentToStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "assignParentToStudentV1",
      () =>
        this.studentService.assignParentToStudentV1(
          studentId,
          assignParentDto,
          currentUser.sub,
        ),
      RequestMethod.POST,
    );
  }

  @Post(":id/assign-parent/single")
  @ApiOperation(ASSIGN_SINGLE_PARENT_TO_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 201,
    ...ASSIGN_SINGLE_PARENT_TO_STUDENT_SUCCESS_RESPONSE,
    type: StudentParentResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 404, description: "Student or Parent not found" })
  @ApiResponse({
    status: 409,
    description: "Parent already assigned to student",
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:update")
  async assignSingleParentToStudent(
    @Res() res: Response,
    @Param("id") studentId: string,
    @Body() assignSingleParentDto: AssignSingleParentToStudentDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "assignSingleParentToStudent",
      () =>
        this.studentService.assignSingleParentToStudent(
          studentId,
          assignSingleParentDto,
          currentUser.sub,
        ),
      RequestMethod.POST,
    );
  }

  @Delete(":studentId/remove-parent/:parentId")
  @ApiOperation(REMOVE_PARENT_FROM_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...REMOVE_PARENT_FROM_STUDENT_SUCCESS_RESPONSE,
  })
  @ApiResponse({ status: 404, description: "Relationship not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:update")
  async removeParentFromStudent(
    @Res() res: Response,
    @Param("studentId") studentId: string,
    @Param("parentId") parentId: string,
  ) {
    return this.handleRequest(
      res,
      "removeParentFromStudent",
      () => this.studentService.removeParentFromStudent(studentId, parentId),
      RequestMethod.DELETE,
    );
  }

  @Get(":id/parents")
  @ApiOperation(GET_PARENTS_BY_STUDENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_PARENTS_BY_STUDENT_SUCCESS_RESPONSE,
    type: ParentListResponseDto,
  })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getParentsByStudent(
    @Res() res: Response,
    @Param("id") studentId: string,
    @Query() query: ParentsByStudentQueryDto,
  ) {
    return this.handleRequest(
      res,
      "getParentsByStudent",
      () => this.studentService.getParentsByStudent(studentId, query),
      RequestMethod.GET,
    );
  }

  @Get("parent/:parentId/students")
  @ApiOperation(GET_STUDENTS_BY_PARENT_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_STUDENTS_BY_PARENT_SUCCESS_RESPONSE,
    type: StudentParentListResponseDto,
  })
  @ApiResponse({ status: 404, description: "Parent not found" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getStudentsByParent(
    @Res() res: Response,
    @Param("parentId") parentId: string,
    @Query() query: StudentsByParentQueryDto,
  ) {
    return this.handleRequest(
      res,
      "getStudentsByParent",
      () => this.studentService.getStudentsByParent(parentId, query),
      RequestMethod.GET,
    );
  }

  @Get("relationships/all")
  @ApiOperation(GET_ALL_STUDENT_PARENT_RELATIONSHIPS_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_ALL_STUDENT_PARENT_RELATIONSHIPS_SUCCESS_RESPONSE,
    type: StudentParentListResponseDto,
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getAllStudentParentRelationships(
    @Res() res: Response,
    @Query() query: StudentParentQueryDto,
  ) {
    return this.handleRequest(
      res,
      "getAllStudentParentRelationships",
      () => this.studentService.getAllStudentParentRelationships(query),
      RequestMethod.GET,
    );
  }

  @Get("list/with-parents")
  @ApiOperation(GET_STUDENTS_WITH_PARENTS_API_OPERATION)
  @ApiResponse({
    status: 200,
    ...GET_STUDENTS_WITH_PARENTS_SUCCESS_RESPONSE,
    type: StudentsWithParentsListResponseDto,
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  @RequirePermissions("student:read")
  async getStudentsWithParents(
    @Res() res: Response,
    @Query() query: StudentsWithParentsQueryDto,
  ) {
    return this.handleRequest(
      res,
      "getStudentsWithParents",
      () => this.studentService.getStudentsWithParents(query),
      RequestMethod.GET,
    );
  }
}
