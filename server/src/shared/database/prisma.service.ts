import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService?: ConfigService) {
    const isProduction = process.env.NODE_ENV === 'production';

    super({
      log: isProduction
        ? ['error', 'warn']
        : ['query', 'info', 'warn', 'error'],
      errorFormat: isProduction ? 'minimal' : 'pretty',
      datasources: {
        db: {
          url: PrismaService.buildDatabaseUrl(),
        },
      },
    });
  }

  /**
   * Build database URL with connection pool configuration
   */
  private static buildDatabaseUrl(): string {
    const baseUrl = process.env.DATABASE_URL;
    if (!baseUrl) {
      throw new Error('DATABASE_URL is not defined');
    }

    // Parse URL to add connection pool parameters
    const url = new URL(baseUrl);
    const params = url.searchParams;

    // Connection pool settings (can be overridden via env vars)
    const connectionLimit =
      process.env.DB_CONNECTION_LIMIT ||
      (process.env.NODE_ENV === 'production' ? '20' : '10');
    const poolTimeout = process.env.DB_POOL_TIMEOUT || '20';
    const connectTimeout = process.env.DB_CONNECT_TIMEOUT || '10';

    // Add connection pool parameters
    if (!params.has('connection_limit')) {
      params.set('connection_limit', connectionLimit);
    }
    if (!params.has('pool_timeout')) {
      params.set('pool_timeout', poolTimeout);
    }
    if (!params.has('connect_timeout')) {
      params.set('connect_timeout', connectTimeout);
    }

    // Enable SSL in production
    if (process.env.NODE_ENV === 'production' && !params.has('sslmode')) {
      params.set('sslmode', 'require');
    }

    return url.toString();
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Database connected successfully');
      this.logger.log(
        `📊 Connection pool configured: ${process.env.DB_CONNECTION_LIMIT || '10'} connections`,
      );

      // Log connection metrics in development
      if (process.env.NODE_ENV !== 'production') {
        await this.logConnectionMetrics();
      }
    } catch (error) {
      this.logger.error('❌ Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }

  /**
   * Get connection pool statistics
   */
  async getConnectionStats() {
    try {
      const result = await this.$queryRaw<any[]>`
        SELECT 
          count(*) as total_connections,
          count(*) FILTER (WHERE state = 'active') as active_connections,
          count(*) FILTER (WHERE state = 'idle') as idle_connections
        FROM pg_stat_activity
        WHERE datname = current_database()
      `;

      const stats = result[0];
      if (!stats) {
        return {
          total_connections: 0,
          active_connections: 0,
          idle_connections: 0,
        };
      }

      // Convert BigInt to Number for JSON serialization
      return {
        total_connections: Number(stats.total_connections),
        active_connections: Number(stats.active_connections),
        idle_connections: Number(stats.idle_connections),
      };
    } catch (error) {
      this.logger.error('Failed to get connection stats', error);
      return null;
    }
  }

  /**
   * Log connection metrics (development only)
   */
  private async logConnectionMetrics() {
    try {
      const stats = await this.getConnectionStats();
      if (stats) {
        this.logger.log(
          `📊 Database connections: ${stats.total_connections} total, ${stats.active_connections} active, ${stats.idle_connections} idle`,
        );
      }
    } catch (_error) {
      // Silently fail - metrics are optional
    }
  }

  /**
   * Check if connection is healthy
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async cleanDb() {
    if (process.env.NODE_ENV === 'production') return;

    const tablenames = await this.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

    const tables = tablenames
      .map(({ tablename }) => tablename)
      .filter((name) => name !== '_prisma_migrations')
      .map((name) => `"public"."${name}"`)
      .join(', ');

    try {
      await this.$executeRawUnsafe(`TRUNCATE TABLE ${tables} CASCADE;`);
    } catch (_error) {
      // Ignore error during cleanup
    }
  }
}
