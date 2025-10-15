import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { DatabaseMonitorService } from './database-monitor.service';

@Global()
@Module({
  providers: [PrismaService, DatabaseMonitorService],
  exports: [PrismaService, DatabaseMonitorService],
})
export class DatabaseModule {}
