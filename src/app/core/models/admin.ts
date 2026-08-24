export interface DashboardKpiResponse {
  totalRevenue: number;
  totalBookings: number;
  uniqueUsers: number;
  avgBookingValue: number;
  totalSeatsSold: number;
  cancellations: number;
  cancellationRate: number;
}

export interface DailyRevenueResponse { date: string; revenue: number; bookingCount: number; }
export interface TheaterRevenueResponse { theaterName: string; theaterCity: string; revenue: number; bookings: number; seatsSold: number; }
export interface OccupancyByDayResponse { dayOfWeek: string; dowNumber: number; avgOccupancyPct: number; }
export interface ShowOccupancyResponse { showId: string; movieTitle: string; showDate: string; totalSeats: number; bookedSeats: number; occupancyPct: number; }
export interface TopMovieResponse { movieId: string; title: string; posterUrl: string; revenue: number; totalBookings: number; seatsSold: number; }
export interface PeakHourResponse { hour: number; bookingCount: number; revenue: number; }
export interface DailyNewUsersResponse { date: string; newUsers: number; }
export interface RepeatBookingRateResponse { totalUsers: number; repeatUsers: number; repeatRatePct: number; }

export interface CreateMovieRequest {
  title: string; description?: string; durationMinutes: number; releaseDate: string;
  language: string; certificate?: string; genres: string[]; castMembers?: string[];
  languages?: string[]; posterUrl?: string; trailerUrl?: string; imdbRating?: number; status?: 'COMING_SOON' | 'NOW_SHOWING' | 'ENDED';
}
export interface UpdateMovieRequest {
  title?: string; description?: string; durationMinutes?: number; releaseDate?: string;
  certificate?: string; genres?: string[]; castMembers?: string[]; languages?: string[];
  posterUrl?: string; trailerUrl?: string;
  imdbRating?: number; status?: 'COMING_SOON' | 'NOW_SHOWING' | 'ENDED';
}
export interface Screen {
  id: string; name: string; type: 'STANDARD' | 'IMAX' | 'DOLBY' | 'FOUR_DX';
  totalSeats: number; layout: any; active: boolean;
}
export interface CreateScreenRequest { name: string; type: Screen['type']; totalSeats: number; layout: any; }
export interface TheaterAdmin { id: string; name: string; city: string; locality: string; address: string; ownerId: string; screenCount: number; active: boolean; }
export interface CreateTheaterRequest { name: string; city: string; locality: string; address?: string; }
export interface CreateShowRequest {
  movieId: string; screenId: string; startTime: string; language: string;
  subtitleLanguage?: string; pricing: Record<string, number>;
}
