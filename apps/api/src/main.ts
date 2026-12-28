import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto as Crypto;
}
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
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

  configureApp(app);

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
