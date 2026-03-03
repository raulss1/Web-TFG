import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi, withXsrfConfiguration } from '@angular/common/http';

import { routes } from './app.routes';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { JwtInterceptor } from './Services/jwt/jwt-interceptor';

// Solo importamos la configuración y el proveedor, NADA de SocialLoginModule
import { SocialAuthServiceConfig, GoogleLoginProvider } from '@abacritt/angularx-social-login';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    
    // Configuramos el cliente HTTP con tus cookies CSRF
    provideHttpClient(
      withXsrfConfiguration({
        cookieName: 'csrftoken',
        headerName: 'X-CSRFToken',
      }),
      withInterceptorsFromDi()
    ), 

    // Interceptor para los tokens de Django
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    },
    
    // Proveemos la librería de gráficas
    provideCharts(withDefaultRegisterables()),

    // Configuración limpia y directa para Google Login
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false, // Falso para que no intente loguear automáticamente
        providers: [
          {
            id: GoogleLoginProvider.PROVIDER_ID,
            provider: new GoogleLoginProvider(
              '523091173111-kmak5e9tbnehtj89iugno4coq83di8eb.apps.googleusercontent.com',
              {
                oneTapEnabled: false, 
                prompt: 'consent'
              }
            )
          }
        ],
        onError: (err) => {
          console.error('Error en la configuración de Google:', err);
        }
      } as SocialAuthServiceConfig,
    }
  ]
};