import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChecklistDto, CreateChecklistItemDto } from './dto/create-checklist.dto';

@Injectable()
export class ChecklistsService {
  constructor(private prisma: PrismaService) {}

  async findAllTemplates(propertyId?: string) {
    const where: any = {};
    if (propertyId) {
      where.OR = [{ propertyId }, { propertyId: null }];
    }
    return this.prisma.checklistTemplate.findMany({
      where,
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneTemplate(id: string) {
    const template = await this.prisma.checklistTemplate.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!template) throw new NotFoundException('Template not found');
    return template;
  }

  async createTemplate(dto: CreateChecklistDto) {
    return this.prisma.checklistTemplate.create({
      data: {
        name: dto.name,
        description: dto.description,
        taskType: dto.taskType as any,
        propertyId: dto.propertyId,
        isDefault: dto.isDefault ?? false,
      },
    });
  }

  async updateTemplate(id: string, dto: Partial<CreateChecklistDto>) {
    await this.findOneTemplate(id);
    return this.prisma.checklistTemplate.update({ where: { id }, data: dto as any });
  }

  async deleteTemplate(id: string) {
    await this.findOneTemplate(id);
    return this.prisma.checklistTemplate.delete({ where: { id } });
  }

  async addItem(templateId: string, dto: CreateChecklistItemDto) {
    await this.findOneTemplate(templateId);
    return this.prisma.checklistTemplateItem.create({
      data: {
        templateId,
        title: dto.title,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
        requiresPhoto: dto.requiresPhoto ?? false,
        category: dto.category,
      },
    });
  }

  async completeTaskItem(taskId: string, itemId: string) {
    return this.prisma.taskChecklistItem.update({
      where: { id: itemId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  }
}
