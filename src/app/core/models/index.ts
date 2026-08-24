// src/app/core/models/index.ts

export interface Movie {
  id:              string;
  title:           string;
  description:     string;
  durationMinutes: number;
  releaseDate:     string;
  language:        string;
  certificate:     string;
  genres:          string[];
  castMembers:     string[];
  languages:       string[];
  posterUrl:       string;
  trailerUrl:      string;
  imdbRating:      number;
  status:          'COMING_SOON' | 'NOW_SHOWING' | 'ENDED';
}

export interface MovieSearchResult {
  id:              string;
  title:           string;
  genres:          string[];
  languages:       string[];
  certificate:     string;
  imdbRating:      number;
  posterUrl:       string;
  status:          string;
  releaseDate:     string;
}

export interface Theater {
  id:          string;
  name:        string;
  city:        string;
  locality:    string;
  address:     string;
  screenCount: number;
}

export interface Show {
  id:                   string;
  movieId:              string;
  movieTitle:           string;
  moviePosterUrl:       string;
  movieDurationMinutes: number;
  screenId:             string;
  screenName:           string;
  screenType:           'STANDARD' | 'IMAX' | 'DOLBY' | 'FOUR_DX';
  theaterId:            string;
  theaterName:          string;
  city:                 string;
  startTime:            string;
  endTime:              string;
  language:             string;
  subtitleLanguage:     string;
  pricing:              Record<string, number>;
  availableSeats:       number;
  status:               'SCHEDULED' | 'OPEN' | 'HOUSEFULL' | 'CANCELLED' | 'COMPLETED';
}

export interface SeatStatus {
  seatId:     string;
  seatType:   'REGULAR' | 'PREMIUM' | 'VIP';
  rowLabel:   string;
  seatNumber: number;
  state:      'AVAILABLE' | 'LOCKED' | 'BOOKED';
  price:      number;
}

export interface SeatAvailabilityResponse {
  showId: string;
  seats:  SeatStatus[];
}

export interface LockSeatsRequest {
  showId:  string;
  seatIds: string[];
}

export interface LockSeatsResponse {
  success:          boolean;
  lockToken:        string;
  expiresInSeconds: number;
  lockedSeats:      string[];
  pricing:          { seatId: string; seatType: string; price: number }[];
}

export interface CreateBookingRequest {
  showId:    string;
  seatIds:   string[];
  lockToken: string;
}

// ShowSnapshot — exactly what the backend stores in bookings.show_snapshot JSONB
export interface ShowSnapshot {
  movieTitle:     string;
  moviePosterUrl: string;   // ← added here
  theaterName:    string;
  theaterCity:    string;
  screenName:     string;
  screenType:     string;
  startTime:      string;
  language:       string;
}

export interface BookingResponse {
  id:             string;
  bookingRef:     string;
  showId:         string;
  showSnapshot:   ShowSnapshot;
  seats: {
    seatId:     string;
    seatType:   string;
    rowLabel:   string;
    seatNumber: number;
    price:      number;
  }[];
  totalAmount:    number;
  convenienceFee: number;
  grandTotal:     number;
  status:         string;
  qrCodeUrl:      string;
  expiresAt:      string;
}

export interface InitiatePaymentResponse {
  gatewayOrderId: string;
  currency:       string;
  amount:         number;
  bookingRef:     string;
  keyId:          string;
}

export interface PageResponse<T> {
  content:       T[];
  page:          number;
  size:          number;
  totalElements: number;
  totalPages:    number;
  last:          boolean;
}

export * from './admin';


export interface StaffMember {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'STAFF';
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}
