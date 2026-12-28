import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { errorInterceptor } from './error.interceptor';
import { jwtInterceptor } from './jwt.interceptor';
import { responseTransformInterceptor } from './response-transform.interceptor';

/** The app and the contract tests call the API with the same configuration. */
export const httpProviders = provideHttpClient(
  withInterceptors([
    responseTransformInterceptor,
    jwtInterceptor,
    errorInterceptor,
  ])
);
