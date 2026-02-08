import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@helper24/shared-types';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('stats')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get dashboard stats' })
  getStats(@CurrentUser() user: any) {
    const managerId = user.role === UserRole.ADMIN ? undefined : user.id;
    return this.dashboardService.getStats(managerId);
  }

  @Get('upcoming-tasks')
  @ApiOperation({ summary: 'Get upcoming tasks' })
  getUpcomingTasks(@CurrentUser() user: any) {
    const managerId = user.role === UserRole.ADMIN ? undefined : user.id;
    return this.dashboardService.getUpcomingTasks(managerId);
  }

  @Get('recent-activity')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get recent activity' })
  getRecentActivity(@CurrentUser() user: any) {
    const managerId = user.role === UserRole.ADMIN ? undefined : user.id;
    return this.dashboardService.getRecentActivity(managerId);
  }

  @Get('occupancy')
  @Roles(UserRole.ADMIN, UserRole.PROPERTY_MANAGER)
  @ApiOperation({ summary: 'Get occupancy rates' })
  getOccupancy(@CurrentUser() user: any) {
    const managerId = user.role === UserRole.ADMIN ? undefined : user.id;
    return this.dashboardService.getOccupancy(managerId);
  }
}
