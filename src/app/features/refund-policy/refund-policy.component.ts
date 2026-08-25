import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-refund-policy',
  templateUrl: './refund-policy.component.html',
  styleUrls: ['./refund-policy.component.scss']
})
export class RefundPolicyComponent {
  constructor(private router: Router) {}

  goToBookings() {
    this.router.navigate(['/bookings']);
  }

  goToHelp() {
    this.router.navigate(['/help']);
  }

  goToContact() {
    this.router.navigate(['/contact']);
  }
}
