// src/app/core/services/api.service.ts  — FINAL consolidated
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Movie, MovieSearchResult, Show, SeatAvailabilityResponse,
  LockSeatsRequest, LockSeatsResponse, CreateBookingRequest,
  BookingResponse, InitiatePaymentResponse, PageResponse, TheaterAdmin, Screen,
  CreateTheaterRequest, CreateScreenRequest, CreateShowRequest, CreateMovieRequest, UpdateMovieRequest,
  DashboardKpiResponse, DailyRevenueResponse, TheaterRevenueResponse, OccupancyByDayResponse, StaffMember,
  ShowOccupancyResponse, TopMovieResponse, PeakHourResponse, DailyNewUsersResponse, RepeatBookingRateResponse
} from '../models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private base = `${environment.apiUrl}/api/v1`;
  constructor(private http: HttpClient) {}

  getMovies(status?: string, page = 0, size = 20, sortBy = 'releaseDate'): Observable<PageResponse<Movie>> {
    let params = new HttpParams().set('page', page).set('size', size).set('sortBy', sortBy);
    if (status) params = params.set('status', status);
    return this.http.get<PageResponse<Movie>>(`${this.base}/movies`, { params });
  }
  getMovie(id: string): Observable<Movie> {
    return this.http.get<Movie>(`${this.base}/movies/${id}`);
  }
  searchMovies(q: string, nowShowing = false, from = 0, size = 20): Observable<MovieSearchResult[]> {
    const params = new HttpParams().set('q', q).set('nowShowing', nowShowing).set('from', from).set('size', size);
    return this.http.get<MovieSearchResult[]>(`${this.base}/movies/search`, { params });
  }
  autocomplete(q: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/movies/search/autocomplete`, {
      params: new HttpParams().set('q', q).set('size', 5)
    });
  }
  filterMovies(genre?: string, language?: string, status?: string, from = 0, size = 20): Observable<MovieSearchResult[]> {
    let params = new HttpParams();
    if (genre)    params = params.set('genre', genre);
    if (language) params = params.set('language', language);
    if (status)   params = params.set('status', status);
    params = params.set('from', from).set('size', size);
    return this.http.get<MovieSearchResult[]>(`${this.base}/movies/search/filter`, { params });
  }

  getPublicShowCities(movieId: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/public/shows/cities`, {
      params: new HttpParams().set('movieId', movieId)
    });
  }

  getShow(id: string): Observable<Show> {
    return this.http.get<Show>(`${this.base}/shows/${id}`);
  }
  getShowsForMovie(movieId: string, city: string): Observable<Show[]> {
    return this.http.get<Show[]>(`${this.base}/shows`, {
      params: new HttpParams().set('movieId', movieId).set('city', city)
    });
  }
  getPublicShowsForMovie(movieId: string, city: string): Observable<Show[]> {
    return this.http.get<Show[]>(`${this.base}/public/shows`, {
      params: new HttpParams().set('movieId', movieId).set('city', city)
    });
  }
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private base = `${environment.apiUrl}/api/v1`;
  constructor(private http: HttpClient) {}

  getSeatAvailability(showId: string): Observable<SeatAvailabilityResponse> {
    return this.http.get<SeatAvailabilityResponse>(`${this.base}/bookings/shows/${showId}/seats`);
  }
  lockSeats(req: LockSeatsRequest): Observable<LockSeatsResponse> {
    return this.http.post<LockSeatsResponse>(`${this.base}/bookings/lock`, req);
  }
  createBooking(req: CreateBookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.base}/bookings`, req);
  }
  initiatePayment(bookingId: string): Observable<InitiatePaymentResponse> {
    return this.http.post<InitiatePaymentResponse>(`${this.base}/payments/initiate`, { bookingId });
  }
  verifyPayment(req: { gatewayOrderId: string; gatewayPaymentId: string; gatewaySignature: string }): Observable<void> {
    return this.http.post<void>(`${this.base}/payments/verify`, req);
  }
  getMyBookings(page = 0, size = 10): Observable<PageResponse<BookingResponse>> {
    return this.http.get<PageResponse<BookingResponse>>(`${this.base}/bookings`, {
      params: new HttpParams().set('page', page).set('size', size)
    });
  }
  getBookingByRef(ref: string): Observable<BookingResponse> {
    return this.http.get<BookingResponse>(`${this.base}/bookings/${ref}`);
  }
  cancelBooking(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/bookings/${id}`);
  }
  refundBooking(bookingId: string, reason?: string) {
    return this.http.post(`${this.base}/payments/refund`, { bookingId, reason });
  }
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = `${environment.apiUrl}/api/v1/admin`;
  private movieBase = `${environment.apiUrl}/api/v1/movies`;
  private theaterBase = `${environment.apiUrl}/api/v1/theaters`;
  private showBase = `${environment.apiUrl}/api/v1/shows`;

  constructor(private http: HttpClient) {}

  getKpis(from: string, to: string) { return this.http.get<DashboardKpiResponse>(`${this.base}/dashboard/kpis`, { params: { from, to } }); }
  getDailyRevenue(from: string, to: string) { return this.http.get<DailyRevenueResponse[]>(`${this.base}/analytics/revenue/daily`, { params: { from, to } }); }
  getTheaterRevenue(year: number, month: number) { return this.http.get<TheaterRevenueResponse[]>(`${this.base}/analytics/revenue/theaters`, { params: { year, month } }); }
  getOccupancyByDay() { return this.http.get<OccupancyByDayResponse[]>(`${this.base}/analytics/occupancy/day-of-week`); }
  getShowOccupancy(date: string) { return this.http.get<ShowOccupancyResponse[]>(`${this.base}/analytics/occupancy/shows`, { params: { date } }); }
  getTopMovies(from: string, to: string, limit = 10) { return this.http.get<TopMovieResponse[]>(`${this.base}/analytics/movies/top`, { params: { from, to, limit } }); }
  getPeakHours(from: string, to: string) { return this.http.get<PeakHourResponse[]>(`${this.base}/analytics/bookings/peak-hours`, { params: { from, to } }); }
  getDailyUsers(from: string, to: string) { return this.http.get<DailyNewUsersResponse[]>(`${this.base}/analytics/users/daily`, { params: { from, to } }); }
  getRepeatRate(from: string, to: string) { return this.http.get<RepeatBookingRateResponse>(`${this.base}/analytics/users/repeat-rate`, { params: { from, to } }); }

  createMovie(req: CreateMovieRequest) { return this.http.post<Movie>(this.movieBase, req); }
  updateMovie(id: string, req: UpdateMovieRequest) { return this.http.put<Movie>(`${this.movieBase}/${id}`, req); }
  deleteMovie(id: string) { return this.http.delete<void>(`${this.movieBase}/${id}`); }
  createTheater(req: CreateTheaterRequest) { return this.http.post<TheaterAdmin>(this.theaterBase, req); }
  getTheatersByCity(city: string) { return this.http.get<TheaterAdmin[]>(`${this.theaterBase}/city/${encodeURIComponent(city)}`); }
  getTheater(id: string) { return this.http.get<TheaterAdmin>(`${this.theaterBase}/${id}`); }
  createScreen(theaterId: string, req: CreateScreenRequest) { return this.http.post<Screen>(`${this.theaterBase}/${theaterId}/screens`, req); }
  getScreens(theaterId: string) { return this.http.get<Screen[]>(`${this.theaterBase}/${theaterId}/screens`); }
  createShow(req: CreateShowRequest) { return this.http.post<any>(this.showBase, req); }
  cancelShow(id: string) { return this.http.delete<void>(`${this.showBase}/${id}`); }

  getStaff() { return this.http.get<StaffMember[]>(`${environment.apiUrl}/api/v1/auth/staff`); }
  createStaff(req: { email: string; password: string; name: string; phone?: string }) {
    return this.http.post<StaffMember>(`${environment.apiUrl}/api/v1/auth/staff`, req);
  }
  updateStaff(id: string, req: { name: string; phone?: string; enabled?: boolean }) {
    return this.http.put<StaffMember>(`${environment.apiUrl}/api/v1/auth/staff/${id}`, req);
  }
  disableStaff(id: string) {
    return this.http.delete<void>(`${environment.apiUrl}/api/v1/auth/staff/${id}`);
  }
}


@Injectable({ providedIn: 'root' })
export class StaffService {
  private base = `${environment.apiUrl}/api/v1`;
  constructor(private http: HttpClient) {}

  getProfile() {
    return this.http.get<StaffMember>(`${this.base}/auth/staff/me`);
  }

  getMovies(page = 0, size = 50) {
    return this.http.get<PageResponse<Movie>>(`${this.base}/movies`, {
      params: new HttpParams().set('page', page).set('size', size).set('sortBy', 'releaseDate')
    });
  }

  getShows(movieId: string, city: string) {
    return this.http.get<Show[]>(`${this.base}/shows`, {
      params: new HttpParams().set('movieId', movieId).set('city', city)
    });
  }

  getSeatAvailability(showId: string) {
    return this.http.get<SeatAvailabilityResponse>(`${this.base}/bookings/shows/${showId}/seats`);
  }

  getBookingByRef(ref: string) {
    return this.http.get<BookingResponse>(`${this.base}/bookings/staff/${encodeURIComponent(ref)}`);
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = `${environment.apiUrl}/api/v1/auth`;
  private readonly TOKEN_KEY = 'cx_access_token';
  private readonly REFRESH_KEY = 'cx_refresh_token';
  private readonly USER_KEY = 'cx_user';
  constructor(private http: HttpClient) {}

  register(email: string, password: string, name: string, phone: string) {
    return this.http.post<any>(`${this.base}/register`, { email, password, name, phone });
  }
  login(email: string, password: string) {
    return this.http.post<any>(`${this.base}/login`, { email, password });
  }
  logout(): Observable<any> {
    return this.http.post(`${this.base}/logout`,
      this.getRefreshToken() ? { refreshToken: this.getRefreshToken() } : {});
  }
  refreshToken(): Observable<any> {
    return this.http.post<any>(`${this.base}/refresh`, { refreshToken: this.getRefreshToken() });
  }
  me() { return this.http.get<any>(`${this.base}/me`); }
  updateProfile(req: { name: string; phone?: string }) { return this.http.put<any>(`${this.base}/me`, req); }
  saveSession(resp: any): void {
    localStorage.setItem(this.TOKEN_KEY, resp.accessToken);
    localStorage.setItem(this.REFRESH_KEY, resp.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(resp.user));
  }
  clearSession(): void {
    [this.TOKEN_KEY, this.REFRESH_KEY, this.USER_KEY].forEach(k => localStorage.removeItem(k));
  }
  getToken(): string | null        { return localStorage.getItem(this.TOKEN_KEY); }
  getRefreshToken(): string | null { return localStorage.getItem(this.REFRESH_KEY); }
  getUser(): any { const u = localStorage.getItem(this.USER_KEY); return u ? JSON.parse(u) : null; }
  isLoggedIn(): boolean { return !!this.getToken(); }
}
