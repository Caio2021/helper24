import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@helper24/shared-types';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'List reports' })
  findAll(@Query() pagination: PaginationDto) {
    return this.reportsService.findAll(pagination.page, pagination.limit);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get report detail' })
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }

  @Post('generate')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Generate report' })
  generate(
    @Body('type') type: string,
    @Body('periodStart') periodStart: string,
    @Body('periodEnd') periodEnd: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.reportsService.generate(type, userId, periodStart, periodEnd);
  }
}
