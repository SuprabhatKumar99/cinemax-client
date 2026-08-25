import { NgModule }               from '@angular/core';
import { BrowserModule }          from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule }    from '@angular/forms';
import { RouterModule, Routes }   from '@angular/router';
import { CommonModule }           from '@angular/common';

import { AuthInterceptor }        from './core/interceptors/auth.interceptor';
import { AuthGuard }              from './core/guards/auth.guard';

import { AppComponent }           from './app.component';
import { NavbarComponent }        from './shared/components/navbar/navbar.component';
import { FooterComponent }        from './shared/components/footer/footer.component';
import { ToastComponent }         from './shared/components/toast/toast.component';
import { ConfirmDialogComponent } from './shared/components/confirm-dialog/confirm-dialog.component';
import { HomeComponent }          from './features/home/home.component';
import { AuthComponent }          from './features/auth/auth.component';
import { MoviesListComponent }    from './features/movies/movies-list/movies-list.component';
import { MovieDetailComponent }   from './features/movies/movie-detail/movie-detail.component';
import { SeatSelectionComponent } from './features/booking/seat-selection/seat-selection.component';
import { PaymentComponent }       from './features/booking/payment/payment.component';
import { ConfirmationComponent }  from './features/booking/confirmation/confirmation.component';
import { MyBookingsComponent }    from './features/bookings/my-bookings.component';
import { NotFoundComponent }      from './features/not-found/not-found.component';
import { AdminComponent }         from './features/admin/admin.component';
import { AdminGuard }             from './core/guards/admin.guard';
import { StaffGuard }            from './core/guards/staff.guard';
import { StaffComponent }        from './features/staff/staff.component';
import { ProfileComponent }      from './features/profile/profile.component';
import { HelpCenterComponent } from './features/help-center/help-center.component';
import { ContactUsComponent } from './features/contact-us/contact-us.component';
import { RefundPolicyComponent } from './features/refund-policy/refund-policy.component';
const routes: Routes = [
  { path: '',                       component: HomeComponent },
  { path: 'auth/login',             component: AuthComponent, data: { mode: 'login' } },
  { path: 'auth/register',          component: AuthComponent, data: { mode: 'register' } },
  { path: 'movies',                 component: MoviesListComponent, data: { status: 'NOW_SHOWING' } },
  { path: 'movies/coming-soon',     component: MoviesListComponent, data: { status: 'COMING_SOON' } },
  { path: 'movies/:id',             component: MovieDetailComponent },
  { path: 'booking/seats/:showId',  component: SeatSelectionComponent, canActivate: [AuthGuard] },
  { path: 'booking/payment',        component: PaymentComponent,        canActivate: [AuthGuard] },
  { path: 'booking/confirmation',   component: ConfirmationComponent,   canActivate: [AuthGuard] },
  { path: 'bookings',               component: MyBookingsComponent,     canActivate: [AuthGuard] },
  { path: 'profile',                component: ProfileComponent,         canActivate: [AuthGuard] },
  { path: 'admin',                  component: AdminComponent,          canActivate: [AdminGuard] },
  { path: 'staff',                  component: StaffComponent,           canActivate: [StaffGuard] },
  { path: 'help',                   component: HelpCenterComponent },
  { path: 'contact',                component: ContactUsComponent },
  { path: 'refund-policy',          component: RefundPolicyComponent },
  { path: '**',                     component: NotFoundComponent }
];

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent, FooterComponent, ToastComponent, ConfirmDialogComponent,
    HomeComponent, AuthComponent,
    MoviesListComponent, MovieDetailComponent,
    SeatSelectionComponent, PaymentComponent, ConfirmationComponent,
    MyBookingsComponent, NotFoundComponent, AdminComponent, StaffComponent, ProfileComponent,
    HelpCenterComponent, ContactUsComponent, RefundPolicyComponent
  ],
  imports: [
    BrowserModule, BrowserAnimationsModule, HttpClientModule,
    FormsModule, ReactiveFormsModule, CommonModule,
    RouterModule.forRoot(routes, { scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
  ],
  providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
  bootstrap: [AppComponent]
})
export class AppModule {}
