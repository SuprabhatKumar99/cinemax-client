import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/api.service';

@Injectable({ providedIn: 'root' })
export class StaffGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    if (!this.auth.isLoggedIn()) return this.router.parseUrl('/auth/login');

    const role = this.auth.getUser()?.role;
    return role === 'STAFF' || role === 'ADMIN'
      ? true
      : this.router.parseUrl('/');
  }
}
