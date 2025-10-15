import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

/**
 * Database Connection Monitoring Service
 * Monitors connection pool health and logs warnings
 */
@Injectable()
export class DatabaseMonitorService {
  private readonly logger = new Logger(DatabaseMonitorService.name);
  private readonly warningThreshold = 0.8; // Warn at 80% capacity

  constructor(private prisma: PrismaService) {}

  /**
   * Get detailed connection pool statistics
   */
  async getDetailedStats() {
    try {
      const stats = await this.prisma.getConnectionStats();
      const poolLimit = parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10);

      if (!stats) {
        return null;
      }

      const totalConnections = Number(stats.total_connections) || 0;
      const activeConnections = Number(stats.active_connections) || 0;
      const idleConnections = Number(stats.idle_connections) || 0;
      const utilization = totalConnections / poolLimit;

      return {
        pool: {
          limit: poolLimit,
          total: totalConnections,
          active: activeConnections,
          idle: idleConnections,
          utilization: Math.round(utilization * 100),
          available: Math.max(0, poolLimit - totalConnections),
        },
        status: this.getPoolStatus(utilization),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to get database stats', error);
      return null;
    }
  }

  /**
   * Determine pool status based on utilization
   */
  private getPoolStatus(utilization: number): string {
    if (utilization >= 0.9) return 'critical';
    if (utilization >= this.warningThreshold) return 'warning';
    if (utilization >= 0.5) return 'moderate';
    return 'healthy';
  }

  /**
   * Check for connection pool issues
   * Runs every 5 minutes in production
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async monitorConnectionPool() {
    if (process.env.NODE_ENV !== 'production') {
      return; // Only run in production
    }

    const stats = await this.getDetailedStats();
    if (!stats) return;

    const { pool, status } = stats;

    // Log warnings if pool is getting full
    if (status === 'critical') {
      this.logger.error(
        `🚨 CRITICAL: Database connection pool at ${pool.utilization}% capacity! (${pool.total}/${pool.limit})`,
      );
    } else if (status === 'warning') {
      this.logger.warn(
        `⚠️  WARNING: Database connection pool at ${pool.utilization}% capacity (${pool.total}/${pool.limit})`,
      );
    }

    // Log detailed stats in verbose mode
    if (process.env.VERBOSE_LOGGING === 'true') {
      this.logger.log(
        `📊 Connection pool: ${pool.active} active, ${pool.idle} idle, ${pool.available} available`,
      );
    }
  }

  /**
   * Get long-running queries (potential connection leaks)
   */
  async getLongRunningQueries(thresholdSeconds = 30) {
    try {
      const queries = await this.prisma.$queryRaw<any[]>`
        SELECT 
          pid,
          now() - query_start as duration,
          state,
          query
        FROM pg_stat_activity
        WHERE state != 'idle'
          AND query NOT LIKE '%pg_stat_activity%'
          AND now() - query_start > interval '${thresholdSeconds} seconds'
        ORDER BY duration DESC
      `;

      if (queries.length > 0) {
        this.logger.warn(
          `⚠️  Found ${queries.length} long-running queries (>${thresholdSeconds}s)`,
        );
      }

      return queries;
    } catch (error) {
      this.logger.error('Failed to get long-running queries', error);
      return [];
    }
  }

  /**
   * Kill idle connections (cleanup)
   */
  async killIdleConnections(idleMinutes = 30) {
    try {
      const result = await this.prisma.$executeRaw`
        SELECT pg_terminate_backend(pid)
        FROM pg_stat_activity
        WHERE datname = current_database()
          AND state = 'idle'
          AND state_change < now() - interval '${idleMinutes} minutes'
          AND pid != pg_backend_pid()
      `;

      if (result > 0) {
        this.logger.log(`🧹 Cleaned up ${result} idle connections`);
      }

      return result;
    } catch (error) {
      this.logger.error('Failed to kill idle connections', error);
      return 0;
    }
  }
}

