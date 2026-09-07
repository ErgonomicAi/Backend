import { Body, Controller, Get, Param, Patch, Post, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateAnalysisDto, UpdateTemplateDto } from './dto';
import { AdminGuard } from './roles.guard';
import { AssessmentsService } from './assessments.service';
import { Req } from '@nestjs/common';
@Controller() @UseGuards(JwtAuthGuard)
export class AssessmentsController {
  constructor(private assessments: AssessmentsService) {}
  @Get('assessment-templates/active') active() { return this.assessments.activeTemplate(); }
  @Get('analyses') history(@Req() req: any) { return this.assessments.history(req.user.sub); }
  @Get('home/summary') summary(@Req() req: any) { return this.assessments.homeSummary(req.user.sub); }
  @Get('analyses/:id') detail(@Req() req: any, @Param('id') id: string) { return this.assessments.getJob(req.user.sub, id); }
  @Post('analyses') @UseInterceptors(AnyFilesInterceptor({ limits: { files: 6, fileSize: 10 * 1024 * 1024 } })) create(@Req() req: any, @Body() dto: CreateAnalysisDto, @UploadedFiles() files: Express.Multer.File[]) { return this.assessments.createJob(req.user.sub, dto.templateId, JSON.parse(dto.slotIds), files); }
  @Get('admin/assessment-templates') @UseGuards(AdminGuard) list() { return this.assessments.listTemplates(); }
  @Patch('admin/assessment-templates/:id') @UseGuards(AdminGuard) update(@Param('id') id: string, @Body() dto: UpdateTemplateDto) { return this.assessments.updateTemplate(id, dto); }
}
