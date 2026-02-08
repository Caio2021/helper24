import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@helper24/shared-types';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks' })
  findAll(
    @Query() pagination: PaginationDto,
    @Query('propertyId') propertyId?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('assigneeId') assigneeId?: string,
  ) {
    return this.tasksService.findAll(pagination.page, pagination.limit, { propertyId, status, type, assigneeId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task detail' })
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Create task' })
  create(@Body() dto: CreateTaskDto, @CurrentUser('id') userId: string) {
    return this.tasksService.create(dto, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Post(':id/assign')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Assign task to service providers' })
  assign(@Param('id') id: string, @Body() dto: AssignTaskDto) {
    return this.tasksService.assign(id, dto.userIds);
  }

  @Patch(':id/accept')
  @Roles(UserRole.SERVICE_PROVIDER)
  @ApiOperation({ summary: 'Accept task assignment' })
  accept(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.tasksService.accept(id, userId);
  }

  @Patch(':id/decline')
  @Roles(UserRole.SERVICE_PROVIDER)
  @ApiOperation({ summary: 'Decline task assignment' })
  decline(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.tasksService.decline(id, userId);
  }

  @Patch(':id/start')
  @Roles(UserRole.SERVICE_PROVIDER)
  @ApiOperation({ summary: 'Start task' })
  start(@Param('id') id: string) {
    return this.tasksService.start(id);
  }

  @Patch(':id/complete')
  @Roles(UserRole.SERVICE_PROVIDER)
  @ApiOperation({ summary: 'Complete task' })
  complete(@Param('id') id: string) {
    return this.tasksService.complete(id);
  }

  @Patch(':id/verify')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Verify completed task' })
  verify(@Param('id') id: string) {
    return this.tasksService.verify(id);
  }
}
