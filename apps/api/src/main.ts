import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto as Crypto;
}
import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { setupSwagger } from './common/swagger/swagger.config';
import { serveWeb } from './common/web/serve-web';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // Helmet for HTTP security
  app.use(
    helmet({
      contentSecurityPolicy: {
        // The achievement and equipment images are on Cloudinary
        directives: {
          imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        },
      },
    }),
  );

  // CORS for frontend
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL', '*'),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Global prefix for api
  app.setGlobalPrefix('api/v1');

  // Global pipes for validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global filters for exceptions
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    // Applies @Exclude(), so fields such as the password never leave the API
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  // Config Swagger for documentation
  setupSwagger(app);

  // The demo serves the web and the API from the same address
  const webRoot = configService.get<string>('WEB_ROOT');
  if (webRoot) {
    serveWeb(app, webRoot);
  }

  // Init server
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);
  console.log(`Application running at: http://localhost:${port}`);
  console.log(`API docs available at: http://localhost:${port}/api/docs`);
}
bootstrap();
