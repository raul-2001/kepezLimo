// Supabase Booking Service
// Handles all booking operations with the Supabase backend

import { apiEndpoint, env } from '../../lib/env';

interface BookingData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  passengers?: string;
  vehicleType?: string;
  service?: string;
  flightNumber?: string;
  specialRequests?: string;
}

// --- Input Validation ---
const MAX_FIELD_LENGTH = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[\d\s\-\+\(\)]{7,20}$/;

function validateBookingData(data: BookingData): string | null {
  if (!data.firstName || data.firstName.trim().length === 0) return 'First name is required';
  if (!data.lastName || data.lastName.trim().length === 0) return 'Last name is required';
  if (!data.email || !EMAIL_REGEX.test(data.email)) return 'Valid email is required';
  if (!data.phone || !PHONE_REGEX.test(data.phone)) return 'Valid phone number is required';
  if (!data.pickupLocation || data.pickupLocation.trim().length === 0) return 'Pickup location is required';
  if (!data.dropoffLocation || data.dropoffLocation.trim().length === 0) return 'Dropoff location is required';
  if (!data.pickupDate) return 'Pickup date is required';

  // Length checks to prevent abuse
  const fields = [data.firstName, data.lastName, data.email, data.pickupLocation, data.dropoffLocation];
  for (const field of fields) {
    if (field && field.length > MAX_FIELD_LENGTH) return `Field exceeds maximum length of ${MAX_FIELD_LENGTH} characters`;
  }
  if (data.specialRequests && data.specialRequests.length > 1000) return 'Special requests must be under 1000 characters';

  return null;
}

// --- Booking Functions ---

export const createBooking = async (bookingData: BookingData): Promise<{
  success: boolean;
  bookingId?: string;
  error?: string;
}> => {
  const validationError = validateBookingData(bookingData);
  if (validationError) return { success: false, error: validationError };

  try {
    const response = await fetch(`${apiEndpoint}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.supabase.anonKey}`,
      },
      body: JSON.stringify(bookingData),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to create booking' };
    }

    return { success: true, bookingId: data.bookingId };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const getAllBookings = async (): Promise<{
  success: boolean;
  bookings?: any[];
  error?: string;
  tokenExpired?: boolean;
  needsAdmin?: boolean;
  adminDetails?: any;
}> => {
  try {
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      return { success: false, tokenExpired: true, error: 'Not logged in. Please sign in to view bookings.' };
    }

    const response = await fetch(`${apiEndpoint}/bookings`, {
      headers: {
        'Authorization': `Bearer ${env.supabase.anonKey}`,
        'X-User-Token': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    let data;
    try {
      data = await response.json();
    } catch {
      return { success: false, error: `Server returned invalid response: ${response.statusText}` };
    }

    if (!response.ok) {
      if (response.status === 401) {
        return { success: false, tokenExpired: true, error: data.error || 'Your session has expired. Please sign in again.' };
      }
      if (response.status === 403) {
        return {
          success: false,
          needsAdmin: true,
          error: data.error || 'Admin access required to view bookings.',
          adminDetails: {
            configuredAdmins: data.configured_admins,
            details: data.details,
            adminEmailsPreview: data.admin_emails_preview,
          },
        };
      }
      return { success: false, error: data.error || 'Failed to fetch bookings' };
    }

    return { success: true, bookings: data.bookings };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const getBooking = async (bookingId: string): Promise<{
  success: boolean;
  booking?: any;
  error?: string;
}> => {
  if (!bookingId || bookingId.trim().length === 0) {
    return { success: false, error: 'Booking ID is required' };
  }

  try {
    const response = await fetch(`${apiEndpoint}/bookings/${bookingId}`, {
      headers: { 'Authorization': `Bearer ${env.supabase.anonKey}` },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to fetch booking' };
    }

    return { success: true, booking: data.booking };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const updateBookingStatus = async (
  bookingId: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
): Promise<{
  success: boolean;
  booking?: any;
  error?: string;
}> => {
  if (!bookingId) return { success: false, error: 'Booking ID is required' };
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return { success: false, error: 'Invalid status value' };
  }

  try {
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      return { success: false, error: 'Not logged in. Please sign in to update bookings.' };
    }

    const response = await fetch(`${apiEndpoint}/bookings/${bookingId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.supabase.anonKey}`,
        'X-User-Token': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ status }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to update booking status' };
    }

    return { success: true, booking: data.booking };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const createAdminBooking = async (bookingData: BookingData): Promise<{
  success: boolean;
  bookingId?: string;
  error?: string;
}> => {
  const validationError = validateBookingData(bookingData);
  if (validationError) return { success: false, error: validationError };

  try {
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      return { success: false, error: 'Not logged in. Please sign in to create bookings.' };
    }

    const response = await fetch(`${apiEndpoint}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.supabase.anonKey}`,
        'X-User-Token': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(bookingData),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to create booking' };
    }

    return { success: true, bookingId: data.bookingId };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};
