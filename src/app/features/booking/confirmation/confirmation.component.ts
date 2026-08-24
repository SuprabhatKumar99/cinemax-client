// src/app/features/booking/confirmation/confirmation.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookingService } from '../../../core/services/api.service';
import { BookingResponse } from '../../../core/models';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss']
})
export class ConfirmationComponent implements OnInit {
  booking:  BookingResponse | null = null;
  errorMsg  = '';

  constructor(private router: Router, private bookingService: BookingService) {}

  ngOnInit() {
    const nav = this.router.getCurrentNavigation()?.extras?.state as { bookingRef?: string };
    const ref = nav?.bookingRef || window.history.state?.bookingRef || sessionStorage.getItem('cx_booking_ref');

    if (ref) {
      this.bookingService.getBookingByRef(ref).subscribe({
        next:  b => { this.booking = b; sessionStorage.removeItem('cx_booking_ref'); },
        error: () => this.errorMsg = 'Could not load your booking. Check My Bookings.'
      });
    } else {
      this.errorMsg = 'No booking reference found.';
    }
  }

  downloadTicket() {
    if (!this.booking?.qrCodeUrl) return;

    // Create a temporary link and trigger download
    const a = document.createElement('a');
    a.href     = this.booking.qrCodeUrl;
    a.download = `CinemaX-${this.booking.bookingRef}.png`;
    a.click();
  }
}
