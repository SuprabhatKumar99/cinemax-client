// src/app/features/auth/auth.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/api.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent implements OnInit {

  mode:         'login' | 'register' = 'login';
  email         = '';
  password      = '';
  name          = '';
  phone         = '';
  showPassword  = false;
  loading       = false;
  errorMsg      = '';
  successMsg    = '';

  private returnUrl = '/';

  constructor(
    private authService: AuthService,
    private router:      Router,
    private route:       ActivatedRoute
  ) {}

  ngOnInit() {
    // If already logged in, redirect away
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }

    // Get return URL from query params (set by auth guard)
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    // Read mode from route: /auth/register vs /auth/login
    const segment = this.route.snapshot.url[0]?.path;
    if (segment === 'register') this.mode = 'register';
  }

  // ─── Login ─────────────────────────────────────────────────

  login() {
    if (!this.email || !this.password) return;
    this.loading  = true;
    this.errorMsg = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (resp) => {
        this.authService.saveSession(resp);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.loading  = false;
        this.errorMsg = err.error?.message || 'Invalid email or password.';
      }
    });
  }

  // ─── Register ──────────────────────────────────────────────

  register() {
    if (!this.email || !this.password || !this.name) return;
    if (this.password.length < 8) {
      this.errorMsg = 'Password must be at least 8 characters.';
      return;
    }

    this.loading  = true;
    this.errorMsg = '';

    this.authService.register(this.email, this.password, this.name, this.phone).subscribe({
      next: (resp) => {
        this.authService.saveSession(resp);
        this.successMsg = 'Account created! Welcome to CinemaX.';
        setTimeout(() => this.router.navigateByUrl(this.returnUrl), 1000);
      },
      error: (err) => {
        this.loading  = false;
        this.errorMsg = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }


  clearForm() {
    this.email      = '';
    this.password   = '';
    this.name       = '';
    this.phone      = '';
    this.errorMsg   = '';
    this.successMsg = '';
    this.loading    = false;
  }

  // ─── Password strength ─────────────────────────────────────

  get passwordStrength(): number {
    const p = this.password;
    let score = 0;
    if (p.length >= 8)              score++;
    if (/[A-Z]/.test(p))            score++;
    if (/[0-9]/.test(p))            score++;
    if (/[^A-Za-z0-9]/.test(p))     score++;
    return score;
  }

  get strengthLabel(): string {
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    return labels[this.passwordStrength];
  }

  get strengthClass(): string {
    const classes = ['', 'weak', 'fair', 'good', 'strong'];
    return classes[this.passwordStrength];
  }
}
