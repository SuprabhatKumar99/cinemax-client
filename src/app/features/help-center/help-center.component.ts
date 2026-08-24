import { Component } from '@angular/core';

interface HelpItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-help-center',
  templateUrl: './help-center.component.html',
  styleUrls: ['./help-center.component.scss']
})
export class HelpCenterComponent {
  activeCategory = 'Payments';
  openIndex: number | null = 0;

  categories = ['Payments', 'Bookings', 'Seats', 'Account', 'Showtimes'];

  private readonly items: Record<string, HelpItem[]> = {
    Payments: [
      {
        question: 'Payment was successful but verification failed. What should I do?',
        answer: 'Do not make another payment immediately. First check My Bookings. If the booking is not confirmed after a few minutes, keep the payment ID and order ID from the payment receipt and contact CinemaX support.'
      },
      {
        question: 'Why can the first payment fail while a second attempt works?',
        answer: 'The payment gateway may require a browser preflight request before the first payment verification request. If that request is interrupted, the payment can succeed while verification temporarily fails. Refreshing or retrying after the backend is available can resolve the issue.'
      },
      {
        question: 'Money was deducted but my booking is not confirmed.',
        answer: 'Please do not purchase the same seats again until the original payment is checked. Open My Bookings and verify the booking status. If it is still pending, contact support with your booking reference, payment ID and order ID.'
      },
      {
        question: 'Can I try payment again?',
        answer: 'Yes, but only after checking whether the previous attempt created a booking. This helps prevent duplicate payments or duplicate seat reservations.'
      }
    ],
    Bookings: [
      {
        question: 'Where can I find my booking?',
        answer: 'After signing in, open My Bookings from the account menu. Your booking reference, show details, seats and payment status are displayed there.'
      },
      {
        question: 'Can I cancel a booking?',
        answer: 'Cancellation availability depends on the booking status and the CinemaX cancellation rules. Use the action available on the booking details page.'
      }
    ],
    Seats: [
      {
        question: 'Why are some seats temporarily unavailable?',
        answer: 'Seats can be locked while another customer is completing payment. A temporary lock is released automatically when the payment window expires.'
      },
      {
        question: 'Why did my selected seats become unavailable?',
        answer: 'Another booking may have completed while you were selecting seats, or your temporary seat lock may have expired. Return to seat selection and choose currently available seats.'
      }
    ],
    Account: [
      {
        question: 'How do I update my profile?',
        answer: 'Sign in, open the account menu and select My Profile. You can update your name and phone number from the profile page.'
      },
      {
        question: 'Can I book tickets before signing in?',
        answer: 'You can browse movies, cities and showtimes before signing in. Sign-in is required when you proceed to protected booking and payment steps.'
      }
    ],
    Showtimes: [
      {
        question: 'Why are cities different for each movie?',
        answer: 'CinemaX loads cities dynamically from currently available shows for the selected movie. A city appears only when that movie has available showtimes there.'
      },
      {
        question: 'Why is a city not showing?',
        answer: 'The selected movie may not have an available show in that city. Check another date or return later when the theater schedule is updated.'
      }
    ]
  };

  get activeItems(): HelpItem[] {
    return this.items[this.activeCategory] || [];
  }

  selectCategory(category: string) {
    this.activeCategory = category;
    this.openIndex = 0;
  }

  toggle(index: number) {
    this.openIndex = this.openIndex === index ? null : index;
  }
}
