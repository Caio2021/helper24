import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ChecklistsService } from './checklists.service';
import { CreateChecklistDto, CreateChecklistItemDto } from './dto/create-checklist.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@helper24/shared-types';

@ApiTags('Checklists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('checklists')
export class ChecklistsController {
  constructor(private checklistsService: ChecklistsService) {}

  @Get('templates')
  @ApiOperation({ summary: 'List checklist templates' })
  findAll(@Query('propertyId') propertyId?: string) {
    return this.checklistsService.findAllTemplates(propertyId);
  }

  @Get('templates/:id')
  @ApiOperation({ summary: 'Get template detail' })
  findOne(@Param('id') id: string) {
    return this.checklistsService.findOneTemplate(id);
  }

  @Post('templates')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Create checklist template' })
  create(@Body() dto: CreateChecklistDto) {
    return this.checklistsService.createTemplate(dto);
  }

  @Patch('templates/:id')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Update template' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateChecklistDto>) {
    return this.checklistsService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Delete template' })
  remove(@Param('id') id: string) {
    return this.checklistsService.deleteTemplate(id);
  }

  @Post('templates/:id/items')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Add item to template' })
  addItem(@Param('id') id: string, @Body() dto: CreateChecklistItemDto) {
    return this.checklistsService.addItem(id, dto);
  }

  @Patch('task/:taskId/items/:itemId/complete')
  @ApiOperation({ summary: 'Complete a checklist item' })
  completeItem(@Param('taskId') taskId: string, @Param('itemId') itemId: string) {
    return this.checklistsService.completeTaskItem(taskId, itemId);
  }
}
