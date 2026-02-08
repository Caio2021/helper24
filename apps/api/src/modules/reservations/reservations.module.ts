import { Module } from '@nestjs/common';
import { ReservationsController } from './reservations.controller';
import { ReservationsService } from './reservations.service';
import { IcalSyncService } from './ical-sync.service';

@Module({
  controllers: [ReservationsController],
  providers: [ReservationsService, IcalSyncService],
  exports: [ReservationsService, IcalSyncService],
})
export class ReservationsModule {}
