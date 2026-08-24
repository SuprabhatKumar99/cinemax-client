import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminService, MovieService } from '../../core/services/api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { CreateMovieRequest, CreateScreenRequest, CreateShowRequest, CreateTheaterRequest, Movie, Screen, StaffMember, TheaterAdmin, UpdateMovieRequest } from '../../core/models';

@Component({ selector: 'app-admin', templateUrl: './admin.component.html', styleUrls: ['./admin.component.scss'] })
export class AdminComponent implements OnInit {
  activeTab: 'dashboard' | 'movies' | 'theaters' | 'shows' | 'staff' = 'dashboard';
  loading = false; errorMsg = ''; successMsg = '';
  from = ''; to = '';

  kpis: any = null; dailyRevenue: any[] = []; topMovies: any[] = []; occupancyByDay: any[] = [];
  peakHours: any[] = []; repeatRate: any = null;

  movies: Movie[] = []; moviePage = 0; movieTotalPages = 1;
  editingMovieId: string | null = null;
  movieForm: CreateMovieRequest = this.emptyMovie();

  theaterCity = ''; theaters: TheaterAdmin[] = []; selectedTheater: TheaterAdmin | null = null;
  theaterForm: CreateTheaterRequest = { name: '', city: '', locality: '', address: '' };
  screenForm: CreateScreenRequest = { name: '', type: 'STANDARD', totalSeats: 100, layout: {} };
  screens: Screen[] = [];

  staff: StaffMember[] = [];
  editingStaffId: string | null = null;
  staffForm = { email: '', password: '', name: '', phone: '', enabled: true };

  showDate = ''; showTime = '';
  showForm: CreateShowRequest = { movieId: '', screenId: '', startTime: '', language: '', subtitleLanguage: '', pricing: { REGULAR: 180, PREMIUM: 250, VIP: 450 } };

  constructor(
    private admin: AdminService,
    private moviesService: MovieService,
    private confirmDialog: ConfirmDialogService
  ) {}

  ngOnInit() {
    const today = new Date();
    const prior = new Date(today); prior.setDate(today.getDate() - 29);
    this.from = this.isoDate(prior); this.to = this.isoDate(today);
    this.loadDashboard();
    this.loadMovies();
    this.loadStaff();
  }

  loadDashboard() {
    this.loading = true; this.errorMsg = '';
    forkJoin({
      kpis: this.admin.getKpis(this.from, this.to),
      daily: this.admin.getDailyRevenue(this.from, this.to),
      top: this.admin.getTopMovies(this.from, this.to, 10),
      dow: this.admin.getOccupancyByDay(),
      peak: this.admin.getPeakHours(this.from, this.to),
      repeat: this.admin.getRepeatRate(this.from, this.to)
    }).subscribe({ next: r => { Object.assign(this, { kpis: r.kpis, dailyRevenue: r.daily, topMovies: r.top, occupancyByDay: r.dow, peakHours: r.peak, repeatRate: r.repeat }); this.loading = false; }, error: e => { this.loading = false; this.errorMsg = e.error?.message || 'Could not load admin analytics.'; } });
  }

  loadMovies() {
    this.moviesService.getMovies(undefined, this.moviePage, 20, 'releaseDate').subscribe({ next: p => { this.movies = p.content; this.movieTotalPages = p.totalPages; }, error: e => this.errorMsg = e.error?.message || 'Could not load movies.' });
  }

  editMovie(movie: Movie) {
    this.editingMovieId = movie.id;
    this.movieForm = { title: movie.title, description: movie.description, durationMinutes: movie.durationMinutes, releaseDate: movie.releaseDate, language: movie.language, certificate: movie.certificate, genres: [...movie.genres], castMembers: [...movie.castMembers], languages: [...movie.languages], posterUrl: movie.posterUrl , trailerUrl: movie.trailerUrl, imdbRating: movie.imdbRating, status: movie.status };
  }

  saveMovie() {
    this.loading = true; this.errorMsg = '';
    const request: UpdateMovieRequest | CreateMovieRequest = { ...this.movieForm, genres: this.csv(this.movieForm.genres as any), castMembers: this.csv(this.movieForm.castMembers as any), languages: this.csv(this.movieForm.languages as any) } as any;
    const call = this.editingMovieId ? this.admin.updateMovie(this.editingMovieId, request as UpdateMovieRequest) : this.admin.createMovie(request as CreateMovieRequest);
    call.subscribe({ next: () => { this.loading = false; this.successMsg = this.editingMovieId ? 'Movie updated.' : 'Movie created.'; this.resetMovie(); this.loadMovies(); }, error: e => { this.loading = false; this.errorMsg = e.error?.message || 'Movie save failed.'; } });
  }

  deleteMovie(movie: Movie) {
    this.confirmDialog.confirm(
      `Delete ${movie.title}?`,
      'Delete movie',
      'Delete'
    ).subscribe(confirmed => {
      if (!confirmed) return;
      this.admin.deleteMovie(movie.id).subscribe({ next: () => this.loadMovies(), error: e => this.errorMsg = e.error?.message || 'Movie deletion failed.' });
    });
  }

  resetMovie() { this.editingMovieId = null; this.movieForm = this.emptyMovie(); }

  searchTheaters() {
    if (!this.theaterCity.trim()) return;
    this.admin.getTheatersByCity(this.theaterCity.trim()).subscribe({ next: x => this.theaters = x, error: e => this.errorMsg = e.error?.message || 'Could not load theaters.' });
  }

  createTheater() {
    this.admin.createTheater(this.theaterForm).subscribe({ next: t => { this.successMsg = 'Theater created.'; this.theaterCity = t.city; this.theaterForm = { name: '', city: '', locality: '', address: '' }; this.searchTheaters(); }, error: e => this.errorMsg = e.error?.message || 'Theater creation failed.' });
  }

  selectTheater(t: TheaterAdmin) { this.selectedTheater = t; this.showForm.screenId = ''; this.admin.getScreens(t.id).subscribe({ next: x => this.screens = x, error: e => this.errorMsg = e.error?.message || 'Could not load screens.' }); }

    createScreen() {
      if (!this.selectedTheater) return;

      const totalSeats = Number(this.screenForm.totalSeats);

      if (!Number.isInteger(totalSeats) || totalSeats < 1) {
        this.errorMsg = 'Total seats must be at least 1.';
        return;
      }

      const request: CreateScreenRequest = {
        ...this.screenForm,
        totalSeats,
        layout: this.generateScreenLayout(totalSeats)
      };

      this.admin.createScreen(this.selectedTheater.id, request).subscribe({ next: s => { this.screens = [...this.screens, s]; this.screenForm = { name: '', type: 'STANDARD', totalSeats: 100, layout: {} }; this.successMsg = 'Screen created.'; }, error: e => this.errorMsg = e.error?.message || 'Screen creation failed.' });
    }

      private generateScreenLayout(totalSeats: number) {
        const seatsPerRow = 10;
        const rows: any[] = [];

        for (let index = 0; index < totalSeats; index += seatsPerRow) {
          const rowSeats: any[] = [];
          const rowNumber = Math.floor(index / seatsPerRow);

          for (let seatIndex = 0; seatIndex < seatsPerRow && index + seatIndex < totalSeats; seatIndex++) {
            rowSeats.push({
              number: seatIndex + 1,
              type: 'REGULAR',
              x: seatIndex,
              y: rowNumber
            });
          }

          rows.push({
            label: String.fromCharCode(65 + rowNumber),
            seats: rowSeats
          });
        }

        return { rows };
      }

  createShow() {
    if (!this.showDate || !this.showTime) { this.errorMsg = 'Please select a show date and time.'; return; }
    const request = { ...this.showForm, startTime: `${this.showDate}T${this.showTime}` };
    this.admin.createShow(request).subscribe({ next: () => { this.successMsg = 'Show scheduled.'; this.showDate = ''; this.showTime = ''; this.showForm = { ...this.showForm, startTime: '' }; }, error: e => this.errorMsg = e.error?.message || 'Show scheduling failed.' });
  }

  loadStaff() {
    this.admin.getStaff().subscribe({
      next: staff => this.staff = staff,
      error: e => this.errorMsg = e.error?.message || 'Could not load staff.'
    });
  }

  saveStaff() {
    this.loading = true;
    this.errorMsg = '';

    const call = this.editingStaffId
      ? this.admin.updateStaff(this.editingStaffId, {
          name: this.staffForm.name,
          phone: this.staffForm.phone,
          enabled: this.staffForm.enabled
        })
      : this.admin.createStaff(this.staffForm);

    call.subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = this.editingStaffId ? 'Staff member updated.' : 'Staff member created.';
        this.resetStaff();
        this.loadStaff();
      },
      error: e => {
        this.loading = false;
        this.errorMsg = e.error?.message || 'Staff save failed.';
      }
    });
  }

  editStaff(staff: StaffMember) {
    this.editingStaffId = staff.id;
    this.staffForm = {
      email: staff.email,
      password: '',
      name: staff.name,
      phone: staff.phone || '',
      enabled: staff.enabled
    };
  }

  disableStaff(staff: StaffMember) {
    this.confirmDialog.confirm(
      `Disable ${staff.name}? They will no longer be able to use staff access.`,
      'Disable staff account',
      'Disable'
    ).subscribe(confirmed => {
      if (!confirmed) return;

      this.admin.disableStaff(staff.id).subscribe({
        next: () => {
          this.successMsg = 'Staff account disabled.';
          this.loadStaff();
        },
        error: e => this.errorMsg = e.error?.message || 'Could not disable staff account.'
      });
    });
  }

  resetStaff() {
    this.editingStaffId = null;
    this.staffForm = { email: '', password: '', name: '', phone: '', enabled: true };
  }

  clearMessages() { this.errorMsg = ''; this.successMsg = ''; }
  maxRevenue(): number { return Math.max(1, ...this.dailyRevenue.map(x => Number(x.revenue || 0))); }
  maxPeak(): number { return Math.max(1, ...this.peakHours.map(x => Number(x.bookingCount || 0))); }
  csv(v: any): string[] { return Array.isArray(v) ? v : String(v || '').split(',').map(x => x.trim()).filter(Boolean); }
  private emptyMovie(): CreateMovieRequest { return { title: '', description: '', durationMinutes: 120, releaseDate: this.isoDate(new Date()), language: 'Hindi', certificate: 'U', genres: [], castMembers: [], languages: ['Hindi'], posterUrl: '', trailerUrl: '', imdbRating: 0, status: 'COMING_SOON' }; }
  private isoDate(d: Date) { return d.toISOString().slice(0, 10); }
}
