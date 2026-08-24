import { Component, OnInit } from '@angular/core';
import { StaffService } from '../../core/services/api.service';
import { BookingResponse, Movie, SeatAvailabilityResponse, Show, StaffMember } from '../../core/models';

@Component({
  selector: 'app-staff',
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss']
})
export class StaffComponent implements OnInit {
  activeTab: 'shows' | 'seats' | 'bookings' = 'shows';
  profile: StaffMember | null = null;

  movies: Movie[] = [];
  city = '';
  movieId = '';
  shows: Show[] = [];
  selectedShow: Show | null = null;
  seats: SeatAvailabilityResponse | null = null;

  bookingRef = '';
  booking: BookingResponse | null = null;

  loading = false;
  errorMsg = '';
  successMsg = '';

  constructor(private staff: StaffService) {}

  ngOnInit() {
    this.staff.getProfile().subscribe({
      next: profile => this.profile = profile,
      error: err => this.errorMsg = err.error?.message || 'Could not load staff profile.'
    });

    this.staff.getMovies().subscribe({
      next: page => this.movies = page.content,
      error: err => this.errorMsg = err.error?.message || 'Could not load movies.'
    });
  }

  searchShows() {
    if (!this.movieId || !this.city.trim()) {
      this.errorMsg = 'Select a movie and enter a city.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    this.staff.getShows(this.movieId, this.city.trim()).subscribe({
      next: shows => {
        this.shows = shows;
        this.selectedShow = null;
        this.seats = null;
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Could not load shows.';
      }
    });
  }

  checkSeats(show: Show) {
    this.selectedShow = show;
    this.activeTab = 'seats';
    this.loading = true;
    this.errorMsg = '';

    this.staff.getSeatAvailability(show.id).subscribe({
      next: seats => {
        this.seats = seats;
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Could not load seat availability.';
      }
    });
  }

  lookupBooking() {
    if (!this.bookingRef.trim()) {
      this.errorMsg = 'Enter a booking reference.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    this.staff.getBookingByRef(this.bookingRef.trim()).subscribe({
      next: booking => {
        this.booking = booking;
        this.loading = false;
      },
      error: err => {
        this.booking = null;
        this.loading = false;
        this.errorMsg = err.error?.message || 'Booking not found.';
      }
    });
  }

  availableSeats(): number {
    return this.seats?.seats.filter(s => s.state === 'AVAILABLE').length || 0;
  }

  lockedSeats(): number {
    return this.seats?.seats.filter(s => s.state === 'LOCKED').length || 0;
  }

  bookedSeats(): number {
    return this.seats?.seats.filter(s => s.state === 'BOOKED').length || 0;
  }

  clearMessages() {
    this.errorMsg = '';
    this.successMsg = '';
  }
}
