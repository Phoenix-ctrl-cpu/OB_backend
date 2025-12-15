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
  RequestMethod,
} from "@nestjs/common";
import { BaseController } from "@common/controller/base.controller";
import { Response } from "express";
import { SubjectService } from "./subject.service";
import { PaginationConfig } from "@common/config/pagination.config";
import {
  CreateSubjectDto,
  UpdateSubjectDto,
  SubjectResponseDto,
} from "./dto/subject.dto";
import {
  AssignSubjectToTutorDto,
  TutorSubjectListResponseDto,
} from "./dto/tutor-subject.dto";
import {
  StudentSubjectListResponseDto,
  UpdateStudentSubjectsDto,
} from "./dto/student-subject.dto";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import { JwtUser } from "@common/types/jwt-user.type";
import {
  CREATE_SUBJECT_API_OPERATION,
  CREATE_SUBJECT_SUCCESS_RESPONSE,
  UPDATE_SUBJECT_API_OPERATION,
  UPDATE_SUBJECT_SUCCESS_RESPONSE,
  DELETE_SUBJECT_API_OPERATION,
  DELETE_SUBJECT_SUCCESS_RESPONSE,
  GET_ALL_SUBJECTS_API_OPERATION,
  GET_ALL_SUBJECTS_SUCCESS_RESPONSE,
  GET_SUBJECT_BY_ID_API_OPERATION,
  GET_SUBJECT_BY_ID_SUCCESS_RESPONSE,
} from "@swagger/subject/subject.crud.constants";
import {
  ASSIGN_SUBJECT_TO_TUTOR_API_OPERATION,
  ASSIGN_SUBJECT_TO_TUTOR_SUCCESS_RESPONSE,
  REMOVE_SUBJECT_FROM_TUTOR_API_OPERATION,
  REMOVE_SUBJECT_FROM_TUTOR_SUCCESS_RESPONSE,
  GET_TUTORS_BY_SUBJECT_API_OPERATION,
  GET_TUTORS_BY_SUBJECT_SUCCESS_RESPONSE,
  GET_SUBJECTS_BY_TUTOR_API_OPERATION,
  GET_SUBJECTS_BY_TUTOR_SUCCESS_RESPONSE,
  GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_API_OPERATION,
  GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE,
} from "@swagger/subject/tutor-subject.crud.constants";
import {
  GET_STUDENTS_BY_SUBJECT_API_OPERATION,
  GET_STUDENTS_BY_SUBJECT_SUCCESS_RESPONSE,
  GET_SUBJECTS_BY_STUDENT_API_OPERATION,
  GET_SUBJECTS_BY_STUDENT_SUCCESS_RESPONSE,
  GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_API_OPERATION,
  GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE,
  UPDATE_STUDENT_SUBJECTS_API_OPERATION,
  UPDATE_STUDENT_SUBJECTS_SUCCESS_RESPONSE,
} from "@swagger/subject/student-subject.crud.constants";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
@ApiTags("Subject")
@Controller("subject")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class SubjectController extends BaseController {
  constructor(private readonly subjectService: SubjectService) {
    super(SubjectController.name);
  }

  @Post()
  @ApiOperation(CREATE_SUBJECT_API_OPERATION)
  @ApiBody({ type: CreateSubjectDto })
  @ApiOkResponse(CREATE_SUBJECT_SUCCESS_RESPONSE)
  @RequirePermissions("subject:create")
  async createSubject(
    @Res() res: Response,
    @Body() createSubjectDto: CreateSubjectDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createSubject",
      () => this.subjectService.createSubject(createSubjectDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_SUBJECTS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_SUBJECTS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<SubjectResponseDto>,
  })
  @RequirePermissions("subject:list")
  async getAllSubjects(
    @Res() res: Response,
    @Query() paginationDto: BaseSearchPaginationDto,
  ) {
    return this.handleRequest(
      res,
      "getAllSubjects",
      () => this.subjectService.getAllSubjectsPaginated(paginationDto),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_SUBJECT_BY_ID_API_OPERATION)
  @ApiOkResponse(GET_SUBJECT_BY_ID_SUCCESS_RESPONSE)
  @RequirePermissions("subject:read")
  async getSubjectById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getSubjectById",
      () => this.subjectService.getSubjectById(id),
      RequestMethod.GET,
    );
  }

  @Post("update/:id")
  @ApiOperation(UPDATE_SUBJECT_API_OPERATION)
  @ApiBody({ type: UpdateSubjectDto })
  @ApiOkResponse(UPDATE_SUBJECT_SUCCESS_RESPONSE)
  @RequirePermissions("subject:update")
  async updateSubject(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateSubject",
      () =>
        this.subjectService.updateSubject(id, updateSubjectDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Post("delete/:id")
  @ApiOperation(DELETE_SUBJECT_API_OPERATION)
  @ApiOkResponse(DELETE_SUBJECT_SUCCESS_RESPONSE)
  @RequirePermissions("subject:delete")
  async deleteSubject(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteSubject",
      async () => this.subjectService.deleteSubject(id),
      RequestMethod.POST,
    );
  }

  // Tutor-Subject Assignment APIs

  @Post("assign-tutor")
  @ApiOperation(ASSIGN_SUBJECT_TO_TUTOR_API_OPERATION)
  @ApiBody({ type: AssignSubjectToTutorDto })
  @ApiOkResponse(ASSIGN_SUBJECT_TO_TUTOR_SUCCESS_RESPONSE)
  @RequirePermissions("subject:assign")
  async assignSubjectToTutor(
    @Res() res: Response,
    @Body() assignDto: AssignSubjectToTutorDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "assignSubjectToTutor",
      () => this.subjectService.assignSubjectToTutor(assignDto, currentUser),
      RequestMethod.POST,
    );
  }

  @Post("remove-tutor/:tutorId/:subjectId")
  @ApiOperation(REMOVE_SUBJECT_FROM_TUTOR_API_OPERATION)
  @ApiOkResponse(REMOVE_SUBJECT_FROM_TUTOR_SUCCESS_RESPONSE)
  @RequirePermissions("subject:assign")
  async removeSubjectFromTutor(
    @Res() res: Response,
    @Param("tutorId") tutorId: string,
    @Param("subjectId") subjectId: string,
  ) {
    return this.handleRequest(
      res,
      "removeSubjectFromTutor",
      () => this.subjectService.removeSubjectFromTutor(tutorId, subjectId),
      RequestMethod.POST,
    );
  }

  @Get("tutors/:subjectId")
  @ApiOperation(GET_TUTORS_BY_SUBJECT_API_OPERATION)
  @ApiOkResponse({
    ...GET_TUTORS_BY_SUBJECT_SUCCESS_RESPONSE,
    type: TutorSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getTutorsBySubject(
    @Res() res: Response,
    @Param("subjectId") subjectId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getTutorsBySubject",
      () => this.subjectService.getTutorsBySubject(subjectId, page, limit),
      RequestMethod.GET,
    );
  }

  @Get("subjects/:tutorId")
  @ApiOperation(GET_SUBJECTS_BY_TUTOR_API_OPERATION)
  @ApiOkResponse({
    ...GET_SUBJECTS_BY_TUTOR_SUCCESS_RESPONSE,
    type: TutorSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getSubjectsByTutor(
    @Res() res: Response,
    @Param("tutorId") tutorId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getSubjectsByTutor",
      () => this.subjectService.getSubjectsByTutor(tutorId, page, limit),
      RequestMethod.GET,
    );
  }

  @Get("assignments/all")
  @ApiOperation(GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE,
    type: TutorSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getAllTutorSubjectAssignments(
    @Res() res: Response,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getAllTutorSubjectAssignments",
      () => this.subjectService.getAllTutorSubjectAssignments(page, limit),
      RequestMethod.GET,
    );
  }

  // Student-Subject Assignment APIs
  @Post("update-student-subjects/:studentId")
  @ApiOperation(UPDATE_STUDENT_SUBJECTS_API_OPERATION)
  @ApiBody({ type: UpdateStudentSubjectsDto })
  @ApiOkResponse({
    ...UPDATE_STUDENT_SUBJECTS_SUCCESS_RESPONSE,
    type: StudentSubjectListResponseDto,
  })
  @RequirePermissions("subject:assign")
  async updateStudentSubjects(
    @Res() res: Response,
    @Param("studentId") studentId: string,
    @Body() updateDto: UpdateStudentSubjectsDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateStudentSubjects",
      () =>
        this.subjectService.updateStudentSubjects(
          studentId,
          updateDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get("students/:subjectId")
  @ApiOperation(GET_STUDENTS_BY_SUBJECT_API_OPERATION)
  @ApiOkResponse({
    ...GET_STUDENTS_BY_SUBJECT_SUCCESS_RESPONSE,
    type: StudentSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getStudentsBySubject(
    @Res() res: Response,
    @Param("subjectId") subjectId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getStudentsBySubject",
      () => this.subjectService.getStudentsBySubject(subjectId, page, limit),
      RequestMethod.GET,
    );
  }

  @Get("students/:studentId/subjects")
  @ApiOperation(GET_SUBJECTS_BY_STUDENT_API_OPERATION)
  @ApiOkResponse({
    ...GET_SUBJECTS_BY_STUDENT_SUCCESS_RESPONSE,
    type: StudentSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getSubjectsByStudent(
    @Res() res: Response,
    @Param("studentId") studentId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getSubjectsByStudent",
      () => this.subjectService.getSubjectsByStudent(studentId, page, limit),
      RequestMethod.GET,
    );
  }

  @Get("student-assignments/all")
  @ApiOperation(GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE,
    type: StudentSubjectListResponseDto,
  })
  @RequirePermissions("subject:read")
  async getAllStudentSubjectAssignments(
    @Res() res: Response,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = PaginationConfig.DEFAULT_LIMIT,
  ) {
    return this.handleRequest(
      res,
      "getAllStudentSubjectAssignments",
      () => this.subjectService.getAllStudentSubjectAssignments(page, limit),
      RequestMethod.GET,
    );
  }
}
