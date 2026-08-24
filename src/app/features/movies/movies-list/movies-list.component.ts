// src/app/features/movies/movies-list/movies-list.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Movie, MovieSearchResult } from '../../../core/models';
import { MovieService } from '../../../core/services/api.service';

@Component({
  selector: 'app-movies-list',
  templateUrl: './movies-list.component.html',
  styleUrls: ['./movies-list.component.scss']
})
export class MoviesListComponent implements OnInit {

  movies:        (Movie | MovieSearchResult)[] = [];
  loading        = true;
  searchQuery    = '';
  selectedGenre  = '';
  selectedLanguage = '';
  sortBy         = 'releaseDate';
  currentPage    = 0;
  totalPages     = 1;
  totalElements  = 0;
  pageSize       = 20;

  private searchSubject = new Subject<string>();
  private statusFilter  = '';   // 'NOW_SHOWING' | 'COMING_SOON' | ''

  readonly genreOptions = [
    'Action','Drama','Thriller','Comedy','Sci-Fi','Romance','Horror',
    'Adventure','Animation','Documentary','Biography','Crime'
  ];
  readonly languageOptions = ['Hindi','English','Tamil','Telugu','Malayalam','Kannada','Bengali'];

  constructor(
    private movieService: MovieService,
    private route:  ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    // Read status from route data (set via route config)
    this.route.data.subscribe(data => {
      this.statusFilter = data['status'] || '';
    });

    // Read q from query params (from navbar search)
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.searchQuery = params['q'];
        this.doSearch();
      } else {
        this.loadMovies();
      }
    });

    // Debounced search
    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage = 0;
      if (this.searchQuery.trim().length >= 2) {
        this.doSearch();
      } else if (this.searchQuery.trim().length === 0) {
        this.loadMovies();
      }
    });
  }

  loadMovies() {
    this.loading = true;

    if (this.selectedGenre || this.selectedLanguage) {
      this.movieService.filterMovies(
        this.selectedGenre || undefined,
        this.selectedLanguage || undefined,
        this.statusFilter || undefined,
        this.currentPage * this.pageSize,
        this.pageSize
      ).subscribe({
        next: results => {
          this.movies        = results;
          this.totalElements = results.length;
          this.totalPages    = 1;
          this.loading       = false;
        },
        error: () => { this.loading = false; }
      });
    } else {
      this.movieService.getMovies(
        this.statusFilter || undefined,
        this.currentPage,
        this.pageSize,
        this.sortBy
      ).subscribe({
        next: page => {
          this.movies        = [...page.content].sort((a: any, b: any) => this.compareMovies(a, b));
          this.totalElements = page.totalElements;
          this.totalPages    = page.totalPages;
          this.loading       = false;
        },
        error: () => { this.loading = false; }
      });
    }
  }

  doSearch() {
    if (!this.searchQuery.trim()) { this.loadMovies(); return; }
    this.loading = true;

    this.movieService.searchMovies(
      this.searchQuery,
      this.statusFilter === 'NOW_SHOWING',
      this.currentPage * this.pageSize,
      this.pageSize
    ).subscribe({
      next: results => {
        this.movies        = results;
        this.totalElements = results.length;
        this.totalPages    = 1;
        this.loading       = false;
      },
      error: () => { this.loading = false; }
    });
  }

  onSearchInput()  { this.searchSubject.next(this.searchQuery); }
  applyFilters()   { this.currentPage = 0; this.loadMovies(); }

  private compareMovies(a: any, b: any): number {
    if (this.sortBy === 'title') return String(a.title).localeCompare(String(b.title));
    if (this.sortBy === 'imdbRating') return Number(b.imdbRating || 0) - Number(a.imdbRating || 0);
    return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
  }
  clearSearch()    { this.searchQuery = ''; this.loadMovies(); }
  goToPage(p: number) { this.currentPage = p; this.loadMovies(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  clearAllFilters() {
    this.searchQuery     = '';
    this.selectedGenre   = '';
    this.selectedLanguage = '';
    this.sortBy          = 'releaseDate';
    this.currentPage     = 0;
    this.loadMovies();
  }

  openMovie(movie: any) { this.router.navigate(['/movies', movie.id]); }

  bookMovie(movie: any, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/movies', movie.id], { fragment: 'showtimes' });
  }

  get hasActiveFilters(): boolean {
    return !!(this.searchQuery || this.selectedGenre || this.selectedLanguage);
  }

  get pageTitle(): string {
    if (this.statusFilter === 'NOW_SHOWING')  return 'Now Showing';
    if (this.statusFilter === 'COMING_SOON')  return 'Coming Soon';
    return 'All Movies';
  }
}
