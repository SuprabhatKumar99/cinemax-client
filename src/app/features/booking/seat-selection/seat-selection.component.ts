import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { MovieService, BookingService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Show, SeatStatus } from '../../../core/models';

interface SeatRow {
  label: string;
  seats: SeatStatus[];
}

@Component({
  selector: 'app-seat-selection',
  templateUrl: './seat-selection.component.html',
  styleUrls: ['./seat-selection.component.scss']
})
export class SeatSelectionComponent implements OnInit, OnDestroy {

  show:         Show | null = null;
  allSeats:     SeatStatus[] = [];
  vipRows:      SeatRow[] = [];
  premiumRows:  SeatRow[] = [];
  regularRows:  SeatRow[] = [];

  selectedSeats: SeatStatus[] = [];
  loadingSeats  = true;
  locking       = false;
  lockToken:    string | null = null;

  private timerSec   = 0;
  private timerSub?: Subscription;
  private seatSub?:  Subscription;
  timerDisplay       = '05:00';

  constructor(
    private route:          ActivatedRoute,
    private router:         Router,
    private movieService:   MovieService,
    private bookingService: BookingService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    const showId = this.route.snapshot.paramMap.get('showId')!;

    // Grab show from router navigation state (set by MovieDetailComponent)
    const navState = window.history.state as { show?: Show };
    if (navState?.show) {
      this.show = navState.show;
      this.loadSeats(showId);
    } else {
      this.movieService.getShow(showId).subscribe({
        next: show => { this.show = show; this.loadSeats(showId); },
        error: () => { this.loadingSeats = false; this.router.navigate(['/movies']); }
      });
    }
  }

  private loadSeats(showId: string) {
    this.loadingSeats = true;
    this.seatSub = this.bookingService.getSeatAvailability(showId).subscribe({
      next: resp => {
        this.allSeats = resp.seats;
        this.buildGrid();
        this.loadingSeats = false;
      },
      error: () => { this.loadingSeats = false; }
    });
  }

  private buildGrid() {
    const map = new Map<string, { type: string; seats: SeatStatus[] }>();

    for (const seat of this.allSeats) {
      if (!map.has(seat.rowLabel)) {
        map.set(seat.rowLabel, { type: seat.seatType, seats: [] });
      }
      map.get(seat.rowLabel)!.seats.push(seat);
    }

    this.vipRows     = [];
    this.premiumRows = [];
    this.regularRows = [];

    map.forEach((val, label) => {
      const row: SeatRow = {
        label,
        seats: val.seats.sort((a, b) => a.seatNumber - b.seatNumber)
      };
      if      (val.type === 'VIP')     this.vipRows.push(row);
      else if (val.type === 'PREMIUM') this.premiumRows.push(row);
      else                             this.regularRows.push(row);
    });

    const alpha = (rows: SeatRow[]) => rows.sort((a, b) => a.label.localeCompare(b.label));
    alpha(this.vipRows);
    alpha(this.premiumRows);
    alpha(this.regularRows);
  }

  toggleSeat(seat: SeatStatus) {
    if (seat.state !== 'AVAILABLE') return;
    const idx = this.selectedSeats.findIndex(s => s.seatId === seat.seatId);
    if (idx >= 0) {
      this.selectedSeats.splice(idx, 1);
    } else {
      if (this.selectedSeats.length >= 10) {
        this.toastService.warning('Maximum 10 seats per booking.');
        return;
      }
      this.selectedSeats.push(seat);
    }
  }

  isSelected(seatId: string): boolean {
    return this.selectedSeats.some(s => s.seatId === seatId);
  }

  getSeatTooltip(seat: SeatStatus): string {
    if (seat.state === 'BOOKED') return `${seat.seatId} — Booked`;
    if (seat.state === 'LOCKED') return `${seat.seatId} — Temporarily held`;
    return `${seat.seatId} · ₹${seat.price}`;
  }

  get subtotal():        number { return this.selectedSeats.reduce((s, seat) => s + seat.price, 0); }
  get convenienceFee():  number { return Math.min(this.subtotal * 0.02, 50); }
  get grandTotal():      number { return this.subtotal + this.convenienceFee; }
  get isProceedDisabled(): boolean { return this.selectedSeats.length === 0 || this.locking; }

  proceedToPayment() {
    if (!this.show) return;
    this.locking = true;

    const seatIds = this.selectedSeats.map(s => s.seatId);

    this.bookingService.lockSeats({ showId: this.show.id, seatIds }).subscribe({
      next: resp => {
        this.lockToken = resp.lockToken;
        this.locking   = false;
        this.startTimer(resp.expiresInSeconds);

        resp.pricing.forEach(p => {
          const seat = this.selectedSeats.find(s => s.seatId === p.seatId);
          if (seat) seat.price = p.price;
        });

        seatIds.forEach(id => {
          const seat = this.allSeats.find(s => s.seatId === id);
          if (seat) seat.state = 'LOCKED';
        });

        const paymentState = {
          show:           this.show,
          selectedSeats:  this.selectedSeats,
          lockToken:      resp.lockToken,
          subtotal:       this.subtotal,
          convenienceFee: this.convenienceFee,
          grandTotal:     this.grandTotal,
          lockExpiresAt:  Date.now() + resp.expiresInSeconds * 1000
        };
        sessionStorage.setItem('cx_payment_state', JSON.stringify(paymentState));
        this.router.navigate(['/booking/payment'], { state: paymentState });
      },
      error: err => {
        this.locking = false;
        this.toastService.error(err.error?.message || 'Some seats are no longer available. Please re-select.');
        const showId = this.route.snapshot.paramMap.get('showId')!;
        this.selectedSeats = [];
        this.loadSeats(showId);
      }
    });
  }

  private startTimer(seconds: number) {
    this.timerSec    = seconds;
    this.timerDisplay = this.fmt(seconds);

    this.timerSub = interval(1000).pipe(
      takeWhile(() => this.timerSec > 0)
    ).subscribe(() => {
      this.timerSec--;
      this.timerDisplay = this.fmt(this.timerSec);
      if (this.timerSec === 0) {
        this.toastService.warning('Seat lock expired. Please re-select.');
        this.lockToken     = null;
        this.selectedSeats = [];
        const showId = this.route.snapshot.paramMap.get('showId')!;
        this.loadSeats(showId);
      }
    });
  }

  private fmt(s: number): string {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  goBack() {
    this.router.navigate(['/movies', this.show?.movieId]);
  }

  ngOnDestroy() {
    this.seatSub?.unsubscribe();
    this.timerSub?.unsubscribe();
  }
}
