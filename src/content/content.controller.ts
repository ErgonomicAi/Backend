import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../assessments/roles.guard';
import { ContentItem, ContentKind } from './content.entity';
import { ContentService } from './content.service';

@Controller('content') @UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private content: ContentService) {}
  @Get('admin/all') @UseGuards(AdminGuard) all() { return this.content.all(); }
  @Post('admin') @UseGuards(AdminGuard) create(@Body() data: Partial<ContentItem>) { return this.content.create(data); }
  @Patch('admin/:id') @UseGuards(AdminGuard) update(@Param('id') id: string, @Body() data: Partial<ContentItem>) { return this.content.update(id, data); }
  @Get() list(@Query('kind') kind: ContentKind, @Query('limit') limit?: string) { return this.content.list(kind, limit ? Number(limit) : undefined); }
  @Get(':id') get(@Param('id') id: string) { return this.content.get(id); }
}
