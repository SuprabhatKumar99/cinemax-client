import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap, finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/api.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private refreshing = false;
  private refreshQueue: Array<(token: string | null) => void> = [];

  constructor(private auth: AuthService, private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();
    const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    return next.handle(authReq).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status !== 401 || this.isAuthEndpoint(req.url) || !this.auth.getRefreshToken()) {
          if (err.status === 401 && !this.isAuthEndpoint(req.url)) this.forceLogout();
          return throwError(() => err);
        }
        return this.retryAfterRefresh(req, next, err);
      })
    );
  }

  private retryAfterRefresh(req: HttpRequest<any>, next: HttpHandler, original: HttpErrorResponse): Observable<HttpEvent<any>> {
    if (this.refreshing) {
      return new Observable(observer => {
        this.refreshQueue.push(token => {
          if (!token) { observer.error(original); return; }
          next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).subscribe(observer);
        });
      });
    }

    this.refreshing = true;
    return this.auth.refreshToken().pipe(
      switchMap(resp => {
        this.auth.saveSession(resp);
        const retried = req.clone({ setHeaders: { Authorization: `Bearer ${resp.accessToken}` } });
        this.refreshQueue.splice(0).forEach(cb => cb(resp.accessToken));
        return next.handle(retried);
      }),
      catchError(refreshErr => {
        this.refreshQueue.splice(0).forEach(cb => cb(null));
        this.forceLogout();
        return throwError(() => refreshErr);
      }),
      finalize(() => { this.refreshing = false; })
    );
  }

  private isAuthEndpoint(url: string): boolean { return url.includes('/api/v1/auth/login') || url.includes('/api/v1/auth/register') || url.includes('/api/v1/auth/refresh'); }
  private forceLogout() { this.auth.clearSession(); this.router.navigate(['/auth/login']); }
}
