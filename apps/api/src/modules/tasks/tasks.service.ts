import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  async findAll(page = 1, limit = 20, filters: { propertyId?: string; status?: string; type?: string; assigneeId?: string } = {}) {
    const where: any = {};
    if (filters.propertyId) where.propertyId = filters.propertyId;
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.assigneeId) {
      where.assignments = { some: { userId: filters.assigneeId, isActive: true } };
    }

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          property: { select: { id: true, name: true } },
          assignments: { include: { user: { select: { id: true, firstName: true, lastName: true } } }, where: { isActive: true } },
          _count: { select: { photos: true } },
        },
        orderBy: { scheduledDate: 'asc' },
      }),
      this.prisma.task.count({ where }),
    ]);

    return { data: tasks, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true, address: true } },
        reservation: true,
        assignments: { include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } } },
        checklist: { include: { items: { orderBy: { sortOrder: 'asc' }, include: { photos: true } } } },
        photos: true,
        createdBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(dto: CreateTaskDto, createdById: string) {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: (dto.type as any) || 'CLEANING',
        priority: (dto.priority as any) || 'MEDIUM',
        propertyId: dto.propertyId,
        reservationId: dto.reservationId,
        createdById,
        scheduledDate: new Date(dto.scheduledDate),
        scheduledTime: dto.scheduledTime,
        estimatedMinutes: dto.estimatedMinutes,
      },
    });

    if (dto.checklistTemplateId) {
      await this.attachChecklist(task.id, dto.checklistTemplateId);
    }

    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findOne(id);
    const data: any = { ...dto };
    if (dto.scheduledDate) data.scheduledDate = new Date(dto.scheduledDate);
    delete data.checklistTemplateId;
    return this.prisma.task.update({ where: { id }, data });
  }

  async assign(taskId: string, userIds: string[]) {
    await this.findOne(taskId);
    const assignments = userIds.map((userId) => ({
      taskId,
      userId,
    }));

    await this.prisma.taskAssignment.createMany({ data: assignments, skipDuplicates: true });
    await this.prisma.task.update({ where: { id: taskId }, data: { status: 'ASSIGNED' } });

    return { message: `Task assigned to ${userIds.length} provider(s)` };
  }

  async accept(taskId: string, userId: string) {
    const assignment = await this.prisma.taskAssignment.findUnique({
      where: { taskId_userId: { taskId, userId } },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');

    await this.prisma.taskAssignment.update({
      where: { id: assignment.id },
      data: { acceptedAt: new Date() },
    });
    return { message: 'Task accepted' };
  }

  async decline(taskId: string, userId: string) {
    const assignment = await this.prisma.taskAssignment.findUnique({
      where: { taskId_userId: { taskId, userId } },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');

    await this.prisma.taskAssignment.update({
      where: { id: assignment.id },
      data: { declinedAt: new Date(), isActive: false },
    });
    return { message: 'Task declined' };
  }

  async start(taskId: string) {
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
    });
  }

  async complete(taskId: string) {
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  }

  async verify(taskId: string) {
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status: 'VERIFIED', verifiedAt: new Date() },
    });
  }

  private async attachChecklist(taskId: string, templateId: string) {
    const template = await this.prisma.checklistTemplate.findUnique({
      where: { id: templateId },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!template) return;

    const checklist = await this.prisma.taskChecklist.create({
      data: { taskId, templateId },
    });

    for (const item of template.items) {
      await this.prisma.taskChecklistItem.create({
        data: {
          checklistId: checklist.id,
          title: item.title,
          description: item.description,
          sortOrder: item.sortOrder,
          requiresPhoto: item.requiresPhoto,
        },
      });
    }
  }
}
