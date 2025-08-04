import { Module } from '@nestjs/common';
import { SustainabilityController } from './sustainability.controller';
import { SustainabilityService } from './sustainability.service';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [SustainabilityController],
  providers: [SustainabilityService],
  exports: [SustainabilityService],
})
export class SustainabilityModule {} 