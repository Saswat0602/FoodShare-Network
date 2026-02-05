import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrismaService } from './shared/database/prisma.service';

interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  service: string;
  version: string;
  uptime: number;
  checks: {
    database: {
      status: 'up' | 'down';
      responseTime?: number;
      error?: string;
      connections?: {
        total_connections: number;
        active_connections: number;
        idle_connections: number;
      };
    };
    redis: {
      status: 'up' | 'down' | 'not_configured';
      responseTime?: number;
      error?: string;
    };
  };
  system: {
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    cpu: {
      usage: number;
    };
  };
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Comprehensive health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service health status' })
  async check(): Promise<HealthCheckResponse> {
    const checks: HealthCheckResponse['checks'] = {
      database: { status: 'down' },
      redis: { status: 'not_configured' },
    };

    // Check Database with connection stats
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const connectionStats = await this.prisma.getConnectionStats();

      checks.database = {
        status: 'up',
        responseTime: Date.now() - dbStart,
        connections: connectionStats || undefined,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown database error';
      checks.database = {
        status: 'down',
        responseTime: Date.now() - dbStart,
        error: errorMessage,
      };
    }

    // Check Redis (if configured)
    const redisStart = Date.now();
    try {
      // Redis check would go here if we have a Redis service injected
      // For now, mark as not configured
      checks.redis = {
        status: 'not_configured',
        responseTime: Date.now() - redisStart,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown Redis error';
      checks.redis = {
        status: 'down',
        responseTime: Date.now() - redisStart,
        error: errorMessage,
      };
    }

    // System metrics
    const memUsage = process.memoryUsage();
    const totalMemory = memUsage.heapTotal;
    const usedMemory = memUsage.heapUsed;
    const memPercentage = (usedMemory / totalMemory) * 100;

    // CPU usage (basic estimation)
    const cpuUsage = process.cpuUsage();
    const cpuPercentage =
      ((cpuUsage.user + cpuUsage.system) / 1000000 / process.uptime()) * 100;

    // Determine overall status
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (checks.database.status === 'down') {
      overallStatus = 'unhealthy';
    } else if (checks.redis.status === 'down') {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      service: 'FoodShare Network API',
      version: '1.0.0',
      uptime: Math.floor(process.uptime()),
      checks,
      system: {
        memory: {
          used: Math.round(usedMemory / 1024 / 1024), // MB
          total: Math.round(totalMemory / 1024 / 1024), // MB
          percentage: Math.round(memPercentage * 100) / 100,
        },
        cpu: {
          usage: Math.round(cpuPercentage * 100) / 100,
        },
      },
    };
  }

  @Get('ping')
  @ApiOperation({ summary: 'Simple ping endpoint' })
  @ApiResponse({ status: 200, description: 'Pong response' })
  ping() {
    return {
      message: 'pong',
      timestamp: new Date().toISOString(),
    };
  }
}
