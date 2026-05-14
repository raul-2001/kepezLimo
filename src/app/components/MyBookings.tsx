import { useState, useEffect } from 'react';
import { Calendar, MapPin, Star, X } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { ReviewModal } from './ReviewModal';
import { apiEndpoint, env } from '../../lib/env';

interface Booking {
  id: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
  vehicleType: string;
  status: string;
  estimatedPrice: number;
  userEmail: string;
  userName: string;
}

interface MyBookingsProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  userName: string;
}

export function MyBookings({ isOpen, onClose, userEmail, userName }: MyBookingsProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [reviews, setReviews] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    if (isOpen) {
      loadBookings();
    }
  }, [isOpen, userEmail]);

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${apiEndpoint}/bookings`,
        {
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const userBookings = (data.bookings || []).filter(
          (booking: any) => booking.email === userEmail || booking.userEmail === userEmail
        );
        setBookings(userBookings);

        // Load reviews for all bookings
        await loadReviews(userBookings.map((b: any) => b.id));
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadReviews = async (bookingIds: string[]) => {
    try {
      const reviewPromises = bookingIds.map(async (bookingId) => {
        const response = await fetch(
          `${apiEndpoint}/reviews/${bookingId}`,
          {
            headers: {
              'Authorization': `Bearer ${env.supabase.anonKey}`,
            },
          }
        );
        if (response.ok) {
          const data = await response.json();
          return { bookingId, review: data.review };
        }
        return { bookingId, review: null };
      });

      const results = await Promise.all(reviewPromises);
      const reviewsMap: { [key: string]: any } = {};
      results.forEach(({ bookingId, review }) => {
        if (review) {
          reviewsMap[bookingId] = review;
        }
      });
      setReviews(reviewsMap);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const handleLeaveReview = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowReviewModal(true);
  };

  const handleReviewSubmitted = () => {
    loadBookings(); // Reload to show updated review status
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canLeaveReview = (booking: Booking) => {
    // Can leave review if booking is completed and no review exists
    return booking.status === 'completed' && !reviews[booking.id];
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#0F4C3A]">My Bookings</h2>
              <p className="text-sm text-gray-600">View and review your rides</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading your bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Bookings Yet</h3>
                <p className="text-gray-600">Your booking history will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <Card key={booking.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{booking.vehicleType}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {formatDate(booking.pickupDate)} at {booking.pickupTime}
                        </p>
                      </div>
                      <p className="font-semibold text-[#0F4C3A]">${booking.estimatedPrice}</p>
                    </div>

                    <div className="space-y-2 mb-3">
                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium">Pickup: {booking.pickupLocation}</p>
                          <p className="text-gray-600">Drop-off: {booking.dropoffLocation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Review Section */}
                    {reviews[booking.id] ? (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <p className="text-sm font-semibold">Your Review:</p>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3 w-3 ${
                                  star <= reviews[booking.id].rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 italic">"{reviews[booking.id].comment}"</p>
                      </div>
                    ) : canLeaveReview(booking) && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <Button
                          onClick={() => handleLeaveReview(booking)}
                          variant="outline"
                          className="w-full border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
                        >
                          <Star className="h-4 w-4 mr-2" />
                          Leave a Review
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Review Modal */}
      {selectedBooking && (
        <ReviewModal
          isOpen={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            setSelectedBooking(null);
          }}
          bookingId={selectedBooking.id}
          customerName={userName}
          customerEmail={userEmail}
          onReviewSubmitted={handleReviewSubmitted}
        />
      )}
    </>
  );
}
