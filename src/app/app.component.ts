import { Component, OnInit } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';

@Component({
  selector: 'app-root',
  template: `
    <div class="page-progress-bar" [class.visible]="navigating"></div>
    <app-navbar></app-navbar>
    <main class="app-main"><router-outlet></router-outlet></main>
    <app-footer *ngIf="showFooter"></app-footer>
    <app-toast></app-toast>
    <app-confirm-dialog></app-confirm-dialog>
  `,
  styles: [`
    .app-main { min-height: 100vh; }
    .page-progress-bar {
      position: fixed; top: 0; left: 0; height: 2px; z-index: 9998;
      background: linear-gradient(90deg, #d4922a, #f9cc5c);
      opacity: 0; width: 0; box-shadow: 0 0 8px rgba(240,180,41,0.5);
      transition: opacity 0.3s;
      &.visible { opacity: 1; animation: prog 1.2s ease infinite; }
    }
    @keyframes prog {
      0%   { width: 10%; margin-left: 0; }
      50%  { width: 40%; margin-left: 30%; }
      100% { width: 10%; margin-left: 90%; }
    }
  `]
})
export class AppComponent implements OnInit {
  navigating = false;
  showFooter = true;
  private noFooterRoutes = ['/auth/', '/booking/payment', '/booking/seats'];

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.navigating = true;
        this.showFooter = !this.noFooterRoutes.some(r => event.url.startsWith(r));
      }
      if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError) {
        setTimeout(() => { this.navigating = false; }, 300);
      }
    });
  }
}
