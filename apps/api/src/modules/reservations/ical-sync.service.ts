import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import * as ical from 'node-ical';

@Injectable()
export class IcalSyncService {
  private readonly logger = new Logger(IcalSyncService.name);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledSync() {
    this.logger.log('Starting scheduled iCal sync for all properties...');
    const properties = await this.prisma.property.findMany({
      where: { icalUrl: { not: null }, isActive: true },
      select: { id: true, icalUrl: true, name: true },
    });

    for (const property of properties) {
      if (property.icalUrl) {
        await this.syncProperty(property.id, property.icalUrl);
      }
    }
    this.logger.log(`Scheduled sync completed for ${properties.length} properties`);
  }

  async syncProperty(propertyId: string, icalUrl: string) {
    let eventsFound = 0;
    let eventsCreated = 0;
    let eventsUpdated = 0;

    try {
      const events = await ical.async.fromURL(icalUrl);

      for (const key of Object.keys(events)) {
        const event = events[key];
        if (event.type !== 'VEVENT') continue;

        eventsFound++;
        const externalId = event.uid || key;
        const checkIn = new Date(event.start as any);
        const checkOut = new Date(event.end as any);
        const guestName = (event.summary as string) || undefined;

        const existing = await this.prisma.reservation.findUnique({
          where: { externalId },
        });

        if (existing) {
          await this.prisma.reservation.update({
            where: { externalId },
            data: { checkIn, checkOut, guestName },
          });
          eventsUpdated++;
        } else {
          const reservation = await this.prisma.reservation.create({
            data: {
              propertyId,
              externalId,
              checkIn,
              checkOut,
              guestName,
              source: 'airbnb',
              status: 'CONFIRMED',
            },
          });
          eventsCreated++;
          this.eventEmitter.emit('reservation.created', { reservation, propertyId });
        }
      }

      await this.prisma.icalSyncLog.create({
        data: { propertyId, status: 'success', eventsFound, eventsCreated, eventsUpdated },
      });

      this.logger.log(`Sync success for property ${propertyId}: found=${eventsFound}, created=${eventsCreated}, updated=${eventsUpdated}`);
    } catch (error: any) {
      await this.prisma.icalSyncLog.create({
        data: { propertyId, status: 'error', eventsFound, eventsCreated, eventsUpdated, errorMessage: error.message },
      });
      this.logger.error(`Sync failed for property ${propertyId}: ${error.message}`);
    }
  }
}
