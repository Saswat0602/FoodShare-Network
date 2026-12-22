import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Apply global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Apply Helmet security headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow embedding for development
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Global prefix
  app.setGlobalPrefix(configService.get('API_PREFIX') || 'api/v1');

  // CORS - Environment-aware configuration
  const nodeEnv = configService.get('NODE_ENV') || 'development';
  const isProduction = nodeEnv === 'production';

  let corsOrigins: any;

  if (configService.get('CORS_ORIGIN')) {
    // Use explicit CORS_ORIGIN from environment
    corsOrigins = configService.get('CORS_ORIGIN').split(',');
  } else if (isProduction) {
    // PRODUCTION: Strict CORS - only allow configured domains
    corsOrigins = [
      // Add your production frontend URLs here
      // Example: 'https://foodshare.app', 'https://www.foodshare.app'
    ];
    console.warn(
      '⚠️  PRODUCTION MODE: CORS_ORIGIN not set! Please configure allowed origins.',
    );
  } else {
    // DEVELOPMENT: Permissive CORS for local development
    corsOrigins = [
      'http://localhost:3000', // Next.js default
      'http://localhost:3001', // Alternative Next.js port
      'http://localhost:3002', // Another alternative
      'http://127.0.0.1:3000', // IP version
      'http://127.0.0.1:3001', // IP version
      'http://127.0.0.1:3002', // IP version
      // React Native development - specific IP
      'http://10.41.78.79:3000',
      'http://10.41.78.79:3001',
      'http://10.41.78.79:3002',
      'http://10.41.78.79:8081', // React Native Metro bundler
      'http://10.41.78.79:19006', // Expo development
      // Allow all local network connections for React Native (dev only!)
      /^http:\/\/172\.16\.\d+\.\d+:\d+$/,
      /^http:\/\/192\.168\.\d+\.\d+:\d+$/,
      /^http:\/\/10\.\d+\.\d+\.\d+:\d+$/,
    ];
  }

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
    ],
    exposedHeaders: ['Content-Length', 'X-Total-Count'],
    optionsSuccessStatus: 200, // For legacy browser support
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger documentation
  if (configService.get('ENABLE_SWAGGER')) {
    const config = new DocumentBuilder()
      .setTitle('FoodShare Network API')
      .setDescription('The FoodShare Network API description')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = configService.get('SERVER_PORT') || configService.get('PORT') || 5500;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api/docs`);
  console.log(`CORS enabled for origins:`, corsOrigins);
}
void bootstrap();
