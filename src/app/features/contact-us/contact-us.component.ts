import { Component } from '@angular/core';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.scss']
})
export class ContactUsComponent {
  form = {
    name: '',
    email: '',
    bookingRef: '',
    subject: '',
    message: ''
  };

  submit() {
    const subject = this.form.subject.trim() || 'CinemaX Support Request';
    const body = [
      `Name: ${this.form.name.trim()}`,
      `Email: ${this.form.email.trim()}`,
      `Booking Reference: ${this.form.bookingRef.trim() || 'N/A'}`,
      '',
      this.form.message.trim()
    ].join('\n');

    window.location.href = `mailto:support@cinemax.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
