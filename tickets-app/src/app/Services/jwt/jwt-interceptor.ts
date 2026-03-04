import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { HttpService } from '../Http/http-service';
import { Router } from '@angular/router';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  constructor(private http: HttpService, private router: Router) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    
    request = request.clone({ withCredentials: true });

    return next.handle(request).pipe(
      catchError((error) => {
        // No intentamos refrescar si es login o si ya es la propia petición de refresco
        const isAuthRequest = request.url.includes('login') || request.url.includes('token/refresh');

        if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthRequest) {
          return this.handle401Error(request, next);
        }
        return throwError(() => error);
      })
    );
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler) {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.http.refreshToken().pipe(
        switchMap(() => {
          this.isRefreshing = false;
          this.refreshTokenSubject.next(true); // Avisamos a las peticiones en cola de que ya pueden pasar
          
          // Reintentamos la petición original que había fallado (ahora con la cookie renovada)
          return next.handle(request.clone({ withCredentials: true }));
        }),
        catchError((err) => {
          this.isRefreshing = false;
          // Si el refresco también falla (pasaron las 12 horas), el Guard o el componente manejarán el error
          // this.router.navigate(['/login']);
          return throwError(() => err);
        })
      );
    } else {
      // Si ya hay un refresco en proceso, ponemos esta petición en "espera"
      return this.refreshTokenSubject.pipe(
        filter(token => token !== null),
        take(1),
        switchMap(() => next.handle(request.clone({ withCredentials: true })))
      );
    }
  }
}