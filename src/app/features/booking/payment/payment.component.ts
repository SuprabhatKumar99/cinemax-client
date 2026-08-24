// src/app/features/booking/payment/payment.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { BookingService, AuthService } from '../../../core/services/api.service';

// Razorpay types (loaded from CDN in index.html)
declare const Razorpay: any;

interface PaymentState {
  show:           any;
  selectedSeats:  any[];
  lockToken:      string;
  subtotal:       number;
  convenienceFee: number;
  grandTotal:     number;
  lockExpiresAt?: number;
}

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent implements OnInit, OnDestroy {

  state: PaymentState | null = null;
  private bookingRef = '';
  private bookingId = '';

  contactName  = '';
  contactEmail = '';
  contactPhone = '';
  paymentMethod = 'razorpay';

  processing = false;
  errorMsg   = '';

  timerSeconds = 300;
  timerDisplay = '05:00';
  private timerSub?: Subscription;

  constructor(
    private router:         Router,
    private bookingService: BookingService,
    private authService:    AuthService
  ) {
    // Router state passed from SeatSelectionComponent
    const nav = this.router.getCurrentNavigation()?.extras?.state as PaymentState;
    if (nav) {
      this.state = nav;
    } else {
      const saved = sessionStorage.getItem('cx_payment_state');
      if (saved) { try { this.state = JSON.parse(saved) as PaymentState; } catch { sessionStorage.removeItem('cx_payment_state'); } }
    }
  }

  ngOnInit() {
    if (!this.state) {
      this.router.navigate(['/']);
      return;
    }

    // Pre-fill from auth session
    const user = this.authService.getUser();
    if (user) {
      this.contactName  = user.name  || '';
      this.contactEmail = user.email || '';
      this.contactPhone = user.phone || '';
    }

    const remaining = this.state.lockExpiresAt ? Math.max(0, Math.ceil((this.state.lockExpiresAt - Date.now()) / 1000)) : 300;
    this.startTimer(remaining);
  }

  get isPayDisabled(): boolean {
    return this.processing
      || !this.contactName.trim()
      || !this.contactEmail.trim()
      || this.timerSeconds <= 0;
  }

  // ─── Step 1: Create booking record ────────────────────────

  initiatePayment() {
    if (!this.state) return;
    this.processing = true;
    this.errorMsg   = '';

    // Create the booking first (PENDING state)
    this.bookingService.createBooking({
      showId:    this.state.show.id,
      seatIds:   this.state.selectedSeats.map(s => s.seatId),
      lockToken: this.state.lockToken
    }).subscribe({
      next: booking => { this.bookingId = booking.id; this.bookingRef = booking.bookingRef; sessionStorage.setItem('cx_booking_ref', booking.bookingRef); this.openRazorpay(booking.id, booking.bookingRef); },
      error: err => {
        this.processing = false;
        this.errorMsg   = err.error?.message || 'Failed to create booking. Please try again.';
      }
    });
  }

  // ─── Step 2: Initiate payment → open Razorpay checkout ───

  private openRazorpay(bookingId: string, bookingRef: string) {
    this.bookingService.initiatePayment(bookingId).subscribe({
      next: resp => {
        const options = {
          key:         resp.keyId,
          amount:      resp.amount * 100,   // in paise
          currency:    resp.currency,
          name:        'CinemaX',
          description: `Booking ${bookingRef}`,
          order_id:    resp.gatewayOrderId,
          prefill: {
            name:    this.contactName,
            email:   this.contactEmail,
            contact: this.contactPhone
          },
          theme: {
            color: '#f0b429'   // gold accent
          },
          modal: {
            ondismiss: () => {
              this.processing = false;
              this.errorMsg   = 'Payment cancelled. Your seats are still reserved.';
            }
          },
          handler: (response: any) => this.verifyPayment(response)
        };

        const rzp = new Razorpay(options);
        rzp.open();
        this.processing = false;
      },
      error: err => {
        this.processing = false;
        this.errorMsg   = err.error?.message || 'Could not initiate payment.';
      }
    });
  }

  // ─── Step 3: Verify HMAC signature + confirm booking ─────

  private verifyPayment(response: {
    razorpay_order_id:   string;
    razorpay_payment_id: string;
    razorpay_signature:  string;
  }) {
    this.processing = true;

    this.bookingService.verifyPayment({
      gatewayOrderId:   response.razorpay_order_id,
      gatewayPaymentId: response.razorpay_payment_id,
      gatewaySignature: response.razorpay_signature
    }).subscribe({
      next: () => {
        this.timerSub?.unsubscribe();
        sessionStorage.removeItem('cx_payment_state');
        sessionStorage.setItem('cx_booking_ref', this.extractBookingRef());
        // Navigate to confirmation with booking ref
        this.router.navigate(['/booking/confirmation'], {
          state: { bookingRef: this.extractBookingRef() }
        });
      },
      error: err => {
        this.processing = false;
        this.errorMsg   = err.error?.message || 'Payment verification failed. Please contact support.';
      }
    });
  }

  private extractBookingRef(): string {
    // Extract from state or booking response
    return this.bookingRef || sessionStorage.getItem('cx_booking_ref') || '';
  }

  // ─── Timer ─────────────────────────────────────────────────

  private startTimer(seconds: number) {
    this.timerSeconds = seconds;
    this.timerDisplay = this.fmt(seconds);

    this.timerSub = interval(1000).pipe(
      takeWhile(() => this.timerSeconds > 0)
    ).subscribe(() => {
      this.timerSeconds--;
      this.timerDisplay = this.fmt(this.timerSeconds);
      if (this.timerSeconds === 0) {
        this.errorMsg = 'Your seat reservation has expired. Please start again.';
      }
    });
  }

  private fmt(s: number): string {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  goBack() { this.router.navigate(['/booking/seats', this.state?.show?.id], { state: { show: this.state?.show } }); }

  ngOnDestroy() { this.timerSub?.unsubscribe(); }
}
