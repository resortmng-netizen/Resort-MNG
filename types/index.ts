export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  password?: string;
  role: UserRole;
  created_at: string;
}

export type RoomStatus = 'available' | 'booked' | 'maintenance';

export interface Room {
  id: string;
  room_number: string;
  title?: string | null;
  room_type: string;
  price_per_night: number;
  monthly_price?: number | null;
  description?: string | null;
  image_url?: string | null;
  status: RoomStatus;
  created_at: string;
}

export type BookingStatus = 'pending' | 'verified' | 'rejected' | 'completed';

export interface Booking {
  id: string;
  user_id: string;
  room_id: string;
  check_in: string;
  check_out: string;
  total_days: number;
  total_price: number;
  sender_phone: string;
  screenshot_url: string;
  status: BookingStatus;
  rejection_reason?: string | null;
  created_at: string;
  users?: {
    full_name: string;
    email: string;
    phone?: string;
  };
  rooms?: {
    room_number: string;
    title?: string | null;
    room_type: string;
    price_per_night: number;
  };
}