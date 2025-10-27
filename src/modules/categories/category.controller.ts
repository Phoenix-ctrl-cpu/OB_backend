import { Controller, Get, Res } from "@nestjs/common";
import { RequestMethod } from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiSecurity,
} from "@nestjs/swagger";
import { Response } from "express";
import { BaseController } from "src/common/controller/base.controller";
import { CategoryService } from "./category.service";

@ApiTags("Category")
@Controller("categories")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
export class CategoryController extends BaseController {
  constructor(private readonly categoryService: CategoryService) {
    super(CategoryController.name);
  }

  @Get()
  @ApiOperation({ summary: "Get all categories" })
  @ApiOkResponse({
    description: "Categories retrieved successfully",
  })
  async getAllCategories(@Res() res: Response) {
    return this.handleRequest(
      res,
      "getAllCategories",
      () => this.categoryService.getAllCategories(),
      RequestMethod.GET,
    );
  }
}
