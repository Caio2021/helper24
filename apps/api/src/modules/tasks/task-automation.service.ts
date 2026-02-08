import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TaskAutomationService {
  private readonly logger = new Logger(TaskAutomationService.name);

  constructor(private prisma: PrismaService) {}

  @OnEvent('reservation.created')
  async handleReservationCreated(payload: { reservation: any; propertyId: string }) {
    const { reservation, propertyId } = payload;
    this.logger.log(`Auto-creating tasks for reservation ${reservation.id}`);

    try {
      // Find default cleaning checklist
      const cleaningTemplate = await this.prisma.checklistTemplate.findFirst({
        where: {
          OR: [{ propertyId }, { propertyId: null, isDefault: true }],
          taskType: 'CLEANING',
        },
        include: { items: true },
      });

      // Find property manager as task creator
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
        select: { managerId: true, name: true },
      });

      if (!property) return;

      // Create checkout cleaning task
      const cleaningTask = await this.prisma.task.create({
        data: {
          title: `Limpeza Checkout - ${property.name}`,
          description: 'Limpeza automatica gerada pela reserva',
          type: 'CLEANING',
          priority: 'HIGH',
          propertyId,
          reservationId: reservation.id,
          createdById: property.managerId,
          scheduledDate: new Date(reservation.checkOut),
          scheduledTime: '11:00',
          estimatedMinutes: 120,
          isAutomated: true,
        },
      });

      // Attach checklist if available
      if (cleaningTemplate) {
        const checklist = await this.prisma.taskChecklist.create({
          data: { taskId: cleaningTask.id, templateId: cleaningTemplate.id },
        });

        for (const item of cleaningTemplate.items) {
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

      this.logger.log(`Created cleaning task ${cleaningTask.id} for reservation ${reservation.id}`);
    } catch (error: any) {
      this.logger.error(`Failed to create automated tasks: ${error.message}`);
    }
  }
}
