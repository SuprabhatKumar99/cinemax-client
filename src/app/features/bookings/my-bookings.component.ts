// src/app/features/bookings/my-bookings.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookingService } from '../../core/services/api.service';
import { BookingResponse } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';


declare const Razorpay: any;

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.scss']
})
export class MyBookingsComponent implements OnInit {

  bookings:         BookingResponse[] = [];
  filteredBookings: BookingResponse[] = [];
  loading           = true;
  activeFilter      = 'all';
  expandedId:       string | null = null;

  currentPage  = 0;
  totalPages   = 1;
  pageSize     = 10;

  filters = [
    { label: 'All',       value: 'all' },
    { label: 'Confirmed', value: 'CONFIRMED' },
    { label: 'Cancelled', value: 'CANCELLED' },
    { label: 'Pending',   value: 'PENDING' },
  ];

  constructor(
    private bookingService: BookingService,
    private router:         Router,
    private toastService:   ToastService,
    private confirmDialog:  ConfirmDialogService
  ) {}

  ngOnInit() { this.loadPage(0); }

  loadPage(page: number) {
    this.loading     = true;
    this.currentPage = page;

    this.bookingService.getMyBookings(page, this.pageSize).subscribe({
      next: (resp) => {
        this.bookings    = resp.content;
        this.totalPages  = resp.totalPages;
        this.applyFilter();
        this.loading     = false;
      },
      error: () => { this.loading = false; }
    });
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.applyFilter();
  }

  applyFilter() {
    this.filteredBookings = this.activeFilter === 'all'
      ? this.bookings
      : this.bookings.filter(b => b.status === this.activeFilter);
  }

  viewTicket(booking: BookingResponse) {
    this.expandedId = this.expandedId === booking.id ? null : booking.id;
  }

  downloadQr(booking: BookingResponse) {
    if (!booking.qrCodeUrl) return;
    const a       = document.createElement('a');
    a.href        = booking.qrCodeUrl;
    a.download    = `CinemaX-${booking.bookingRef}.png`;
    a.click();
  }

  requestRefund(booking: BookingResponse) {
    if (booking.status === 'PENDING') {
      this.confirmDialog.confirm(
        `Cancel booking ${booking.bookingRef}?`,
        'Cancel booking',
        'Cancel booking'
      ).subscribe(confirmed => {
        if (!confirmed) return;
        this.bookingService.cancelBooking(booking.id).subscribe({
          next: () => this.loadPage(this.currentPage),
          error: err => this.toastService.error(err.error?.message || 'Cancellation failed.')
        });
      });
      return;
    }
    if (booking.status !== 'CONFIRMED') return;
    this.confirmDialog.confirm(
      `Request a refund for booking ${booking.bookingRef}?`,
      'Request refund',
      'Request refund'
    ).subscribe(confirmed => {
      if (!confirmed) return;
      this.bookingService.refundBooking(booking.id, 'Customer requested refund').subscribe({
        next: () => this.loadPage(this.currentPage),
        error: err => this.toastService.error(err.error?.message || 'Refund request failed.')
      });
    });
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }


  payPendingBooking(booking: BookingResponse) {
    if (booking.status !== 'PENDING') return;

    this.bookingService.initiatePayment(booking.id).subscribe({
      next: resp => {

        const options = {
          key: resp.keyId,
          amount: resp.amount * 100,
          currency: resp.currency,
          name: 'CinemaX',
          description: `Booking ${resp.bookingRef}`,
          order_id: resp.gatewayOrderId,

          theme: {
            color: '#f0b429'
          },

          handler: (response: any) => {

            this.bookingService.verifyPayment({
              gatewayOrderId: response.razorpay_order_id,
              gatewayPaymentId: response.razorpay_payment_id,
              gatewaySignature: response.razorpay_signature
            }).subscribe({
              next: () => {
                this.router.navigate(['/booking/confirmation'], {
                  state: {
                    bookingRef: resp.bookingRef
                  }
                });
              },
              error: err => {
                this.toastService.error(
                  err.error?.message ||
                  'Payment verification failed. Please contact support.'
                );
              }
            });

          },

          modal: {
            ondismiss: () => {
              // User closed Razorpay
              this.loadPage(this.currentPage);
            }
          }
        };

        const razorpay = new Razorpay(options);
        razorpay.open();
      },

      error: err => {
        this.toastService.error(
          err.error?.message ||
          'Could not initiate payment. The booking may have expired.'
        );

        this.loadPage(this.currentPage);
      }
    });
  }


  cancelPendingBooking(booking: BookingResponse) {
    this.confirmDialog.confirm(
      `Cancel pending booking ${booking.bookingRef}?`,
      'Cancel pending booking',
      'Cancel booking'
    ).subscribe(confirmed => {
      if (!confirmed) return;

      this.bookingService.cancelBooking(booking.id).subscribe({
        next: () => {
          this.loadPage(this.currentPage);
        },

        error: err => {
          this.toastService.error(
            err.error?.message ||
            'Cancellation failed.'
          );
        }
      });
    });
  }
  //
}
