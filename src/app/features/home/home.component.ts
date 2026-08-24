// src/app/features/home/home.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Movie, PageResponse } from '../../core/models';
import { MovieService } from '../../core/services/api.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  movies: Movie[] = [];
  loading = true;
  activeGenre = '';

  heroGradient = 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(240,180,41,0.15) 0%, transparent 60%)';

  genres = [
    { label: 'All',      value: '',        icon: '✦' },
    { label: 'Action',   value: 'Action',  icon: '⚡' },
    { label: 'Drama',    value: 'Drama',   icon: '🎭' },
    { label: 'Thriller', value: 'Thriller',icon: '🔪' },
    { label: 'Comedy',   value: 'Comedy',  icon: '😄' },
    { label: 'Sci-Fi',   value: 'Sci-Fi',  icon: '🚀' },
    { label: 'Romance',  value: 'Romance', icon: '♥' },
    { label: 'Horror',   value: 'Horror',  icon: '👁' },
  ];

  constructor(private movieService: MovieService, private router: Router) {}

  ngOnInit() { this.loadMovies(); }

  loadMovies() {
    this.loading = true;
    if (this.activeGenre) {
      this.movieService.filterMovies(this.activeGenre, undefined, 'NOW_SHOWING', 0, 12).subscribe({
        next: results => {
          this.movies = results as Movie[];
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
      return;
    }
    // this.movieService.getMovies('NOW_SHOWING', 0, 12).subscribe({
    //   next: page => {
    //     this.movies = page.content;
    //     this.loading = false;
    //   },
    //   error: () => { this.loading = false; }
    // });
     this.movieService.getMovies('NOW_SHOWING', 0, 12).subscribe({
      next: (page: PageResponse<Movie>) => {
        this.movies = this.activeGenre
          ? page.content.filter(m => m.genres.includes(this.activeGenre))
          : page.content;

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  setGenre(genre: string) {
    this.activeGenre = genre;
    this.loadMovies();
  }

  openMovie(movie: Movie) {
    this.router.navigate(['/movies', movie.id]);
  }

  bookMovie(movie: Movie, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/movies', movie.id], { fragment: 'showtimes' });
  }
}
