import { resolve } from 'node:path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { NextFunction, Request, Response } from 'express';

/**
 * Serves the built Angular app next to the API
 * @param app NestJS application instance
 * @param webRoot folder that contains index.html
 */
export function serveWeb(app: NestExpressApplication, webRoot: string) {
  const root = resolve(webRoot);
  app.useStaticAssets(root);

  // Angular handles its own routes, so unknown paths return index.html
  app.use((request: Request, response: Response, next: NextFunction) => {
    if (request.method !== 'GET' || /^\/api(\/|$)/.test(request.path)) {
      return next();
    }
    response.sendFile('index.html', { root });
  });
}
