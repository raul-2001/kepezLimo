import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { X, Mail, DollarSign, User as UserIcon, FileText, Send, Edit2, Save, XCircle, Plus, CreditCard } from 'lucide-react';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';
import { useAuth } from '../contexts/AuthContext';
import { AddAdditionalTripModal } from './AddAdditionalTripModal';
import { getAppSettings } from '../services/settingsService';

interface BookingDetailModalProps {
  booking: any;
  onClose: () => void;
  onUpdate: () => void;
  isOpen?: boolean;
}

export function BookingDetailModal({ booking, onClose, onUpdate, isOpen = true }: BookingDetailModalProps) {
  const { accessToken } = useAuth();
  const [price, setPrice] = useState(booking.price || '');
  const [chauffeurName, setChauffeurName] = useState(booking.chauffeurName || '');
  const [chauffeurPhone, setChauffeurPhone] = useState(booking.chauffeurPhone || '');
  const [paymentInstructions, setPaymentInstructions] = useState(
    booking.paymentInstructions || 'Payment can be made via cash, credit card, or bank transfer. Invoice will be sent separately.'
  );
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isChargingPayment, setIsChargingPayment] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Trip information edit mode
  const [isEditingTrip, setIsEditingTrip] = useState(false);
  const [editedTrip, setEditedTrip] = useState({
    pickupLocation: booking.pickupLocation || '',
    dropoffLocation: booking.dropoffLocation || '',
    pickupDate: booking.pickupDate || '',
    pickupTime: booking.pickupTime || '',
    vehicleType: booking.vehicleType || '',
    service: booking.service || '',
    passengers: booking.passengers || 1,
    specialRequests: booking.specialRequests || '',
  });

  // Additional trip modal
  const [showAdditionalTripModal, setShowAdditionalTripModal] = useState(false);

  // Customer trips state
  const [customerTrips, setCustomerTrips] = useState<any[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState(false);

  // Payment settings
  const [paymentEnabled, setPaymentEnabled] = useState(false);

  // Fetch all trips for this customer
  const fetchCustomerTrips = async () => {
    setIsLoadingTrips(true);
    try {
      const response = await fetch(
        `${apiEndpoint}/bookings`,
        {
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (response.ok && data.bookings) {
        // Filter bookings for this customer (by email) and exclude current booking
        const trips = data.bookings.filter(
          (b: any) => b.email === booking.email && b.id !== booking.id
        );
        setCustomerTrips(trips);
      }
    } catch (error) {
      console.error('Error fetching customer trips:', error);
    } finally {
      setIsLoadingTrips(false);
    }
  };

  // Load customer trips when editing
  useEffect(() => {
    if (isEditingTrip) {
      fetchCustomerTrips();
    }
  }, [isEditingTrip]);

  // Load payment settings
  useEffect(() => {
    const loadPaymentSettings = async () => {
      try {
        const settings = await getAppSettings();
        setPaymentEnabled(settings.paymentCollectionEnabled);
      } catch (error) {
        console.error('Error loading payment settings:', error);
        setPaymentEnabled(false); // Default to disabled on error
      }
    };
    loadPaymentSettings();
  }, []);

  // Refresh trips after adding a new one
  const handleTripAdded = () => {
    setShowAdditionalTripModal(false);
    setMessage({ type: 'success', text: '✅ New trip added successfully!' });
    // Immediately refresh the customer trips list
    fetchCustomerTrips();
    // Also refresh the parent dashboard
    onUpdate();
  };

  const handleSaveDetails = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      // Update booking with new details
      const response = await fetch(
        `${apiEndpoint}/bookings/${booking.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            price,
            chauffeurName,
            chauffeurPhone,
            paymentInstructions,
            adminNotes,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update booking');
      }

      setMessage({ type: 'success', text: '✅ Booking details saved successfully! Update email sent to customer.' });
      onUpdate();
    } catch (error) {
      console.error('Error saving booking:', error);
      setMessage({ 
        type: 'error', 
        text: `❌ Failed to save details: ${error instanceof Error ? error.message : 'Please try again.'}` 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmAndSendEmail = async () => {
    setIsSendingEmail(true);
    setMessage(null);

    try {
      // First, save the details
      await handleSaveDetails();

      // Then change status to confirmed (this triggers the email)
      const response = await fetch(
        `${apiEndpoint}/bookings/${booking.id}/status`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'confirmed' }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to confirm booking');
      }

      setMessage({ 
        type: 'success', 
        text: '✅ Booking confirmed and confirmation email sent to customer!' 
      });
      
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error confirming booking:', error);
      setMessage({ 
        type: 'error', 
        text: `❌ Failed to confirm booking: ${error instanceof Error ? error.message : 'Please try again.'}` 
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleSendConfirmationEmail = async () => {
    setIsSendingEmail(true);
    setMessage(null);

    try {
      // Save details first
      await handleSaveDetails();

      // Send confirmation email manually
      const response = await fetch(
        `${apiEndpoint}/bookings/${booking.id}/send-confirmation`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send confirmation email');
      }

      setMessage({ 
        type: 'success', 
        text: '✅ Confirmation email sent successfully!' 
      });
    } catch (error) {
      console.error('Error sending confirmation email:', error);
      setMessage({ 
        type: 'error', 
        text: `❌ Failed to send email: ${error instanceof Error ? error.message : 'Please try again.'}` 
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleSaveTripInfo = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch(
        `${apiEndpoint}/bookings/${booking.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pickupLocation: editedTrip.pickupLocation,
            dropoffLocation: editedTrip.dropoffLocation,
            pickupDate: editedTrip.pickupDate,
            pickupTime: editedTrip.pickupTime,
            vehicleType: editedTrip.vehicleType,
            service: editedTrip.service,
            passengers: editedTrip.passengers,
            specialRequests: editedTrip.specialRequests,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update trip information');
      }

      setMessage({ type: 'success', text: '✅ Trip information updated successfully! Update email sent to customer.' });
      setIsEditingTrip(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating trip info:', error);
      setMessage({ 
        type: 'error', 
        text: `❌ Failed to update trip info: ${error instanceof Error ? error.message : 'Please try again.'}` 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEditTrip = () => {
    // Reset to original values
    setEditedTrip({
      pickupLocation: booking.pickupLocation || '',
      dropoffLocation: booking.dropoffLocation || '',
      pickupDate: booking.pickupDate || '',
      pickupTime: booking.pickupTime || '',
      vehicleType: booking.vehicleType || '',
      service: booking.service || '',
      passengers: booking.passengers || 1,
      specialRequests: booking.specialRequests || '',
    });
    setIsEditingTrip(false);
  };

  const handleChargePayment = async () => {
    if (!price || parseFloat(price) <= 0) {
      setMessage({ 
        type: 'error', 
        text: '❌ Please set a valid price before charging.' 
      });
      return;
    }

    if (!booking.paymentMethodId) {
      setMessage({ 
        type: 'error', 
        text: '❌ No payment method saved for this booking. Customer needs to provide card details.' 
      });
      return;
    }

    const confirmCharge = window.confirm(
      `Charge $${parseFloat(price).toFixed(2)} to customer's saved payment method?\n\n` +
      `Customer: ${booking.firstName} ${booking.lastName}\n` +
      `Email: ${booking.email}\n\n` +
      `This action will immediately charge their card.`
    );

    if (!confirmCharge) {
      return;
    }

    setIsChargingPayment(true);
    setMessage(null);

    try {
      const response = await fetch(
        `${apiEndpoint}/charge-payment`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bookingId: booking.id,
            amount: parseFloat(price),
            description: `KEPEZ Limo - ${booking.pickupLocation} to ${booking.dropoffLocation}`
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to charge payment');
      }

      setMessage({ 
        type: 'success', 
        text: `✅ Payment of $${parseFloat(price).toFixed(2)} charged successfully! Customer will receive a Stripe receipt via email.` 
      });
      
      // Refresh the booking data
      setTimeout(() => {
        onUpdate();
      }, 1500);
    } catch (error) {
      console.error('Error charging payment:', error);
      setMessage({ 
        type: 'error', 
        text: `❌ Failed to charge payment: ${error instanceof Error ? error.message : 'Please try again or use Stripe Dashboard.'}` 
      });
    } finally {
      setIsChargingPayment(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#0F4C3A] text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl mb-1">
              {booking.firstName} {booking.lastName}
            </h2>
            <p className="text-sm opacity-90">Booking ID: {booking.id}</p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {/* Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <p className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message.text}
              </p>
            </div>
          )}

          {/* Booking Details (Read-only/Edit mode) */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[#0F4C3A]">Trip Information</h3>
              <div className="flex gap-2">
                {!isEditingTrip ? (
                  <Button
                    onClick={() => setIsEditingTrip(true)}
                    variant="outline"
                    size="sm"
                    className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit Trip Info
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={() => setShowAdditionalTripModal(true)}
                      variant="outline"
                      size="sm"
                      className="border-blue-500 text-blue-600 hover:bg-blue-50 hover:border-blue-600"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Additional Trip
                    </Button>
                    <Button
                      onClick={handleSaveTripInfo}
                      disabled={isSaving}
                      size="sm"
                      className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
                    >
                      <Save className="h-3 w-3 mr-1" />
                      {isSaving ? 'Saving...' : 'Save'}
                    </Button>
                    <Button
                      onClick={handleCancelEditTrip}
                      disabled={isSaving}
                      variant="outline"
                      size="sm"
                      className="border-gray-300"
                    >
                      <XCircle className="h-3 w-3 mr-1" />
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Current Trip */}
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Current Trip</p>
              {!isEditingTrip ? (
                // Read-only view
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Pickup Location</p>
                    <p className="font-medium">{booking.pickupLocation}</p>
                  </div>
                  {booking.stops && booking.stops.length > 0 && (
                    <div>
                      <p className="text-gray-600">Stops</p>
                      {booking.stops.map((stop: string, index: number) => (
                        <p key={index} className="font-medium">
                          {index + 1}. {stop}
                        </p>
                      ))}
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">Drop-off Location</p>
                    <p className="font-medium">{booking.dropoffLocation}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Date & Time</p>
                    <p className="font-medium">{booking.pickupDate} at {booking.pickupTime}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Vehicle Type</p>
                    <p className="font-medium">{booking.vehicleType}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Service Type</p>
                    <p className="font-medium">{booking.service}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Passengers</p>
                    <p className="font-medium">{booking.passengers}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Contact</p>
                    <p className="font-medium">{booking.email}</p>
                    <p className="font-medium">{booking.phone}</p>
                  </div>
                  {booking.specialRequests && booking.specialRequests !== 'None' && (
                    <div className="md:col-span-2">
                      <p className="text-gray-600">Special Requests</p>
                      <p className="font-medium">{booking.specialRequests}</p>
                    </div>
                  )}
                </div>
              ) : (
                // Edit mode
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup Location
                    </label>
                    <input
                      type="text"
                      value={editedTrip.pickupLocation}
                      onChange={(e) => setEditedTrip({ ...editedTrip, pickupLocation: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Drop-off Location
                    </label>
                    <input
                      type="text"
                      value={editedTrip.dropoffLocation}
                      onChange={(e) => setEditedTrip({ ...editedTrip, dropoffLocation: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup Date
                    </label>
                    <input
                      type="date"
                      value={editedTrip.pickupDate}
                      onChange={(e) => setEditedTrip({ ...editedTrip, pickupDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup Time
                    </label>
                    <input
                      type="time"
                      value={editedTrip.pickupTime}
                      onChange={(e) => setEditedTrip({ ...editedTrip, pickupTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Vehicle Type
                    </label>
                    <select
                      value={editedTrip.vehicleType}
                      onChange={(e) => setEditedTrip({ ...editedTrip, vehicleType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    >
                      <option value="Executive Sedan">Executive Sedan</option>
                      <option value="Luxury SUV">Luxury SUV</option>
                      <option value="Passenger Van">Passenger Van</option>
                      <option value="Stretch Limousine">Stretch Limousine</option>
                      <option value="Executive Sprinter">Executive Sprinter</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Service Type
                    </label>
                    <select
                      value={editedTrip.service}
                      onChange={(e) => setEditedTrip({ ...editedTrip, service: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    >
                      <option value="Point to Point">Point to Point</option>
                      <option value="Hourly Service">Hourly Service</option>
                      <option value="Airport Transfer">Airport Transfer</option>
                      <option value="Intercity">Intercity</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Passengers
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={editedTrip.passengers}
                      onChange={(e) => setEditedTrip({ ...editedTrip, passengers: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Information
                    </label>
                    <p className="font-medium text-gray-600 px-3 py-2">{booking.email}</p>
                    <p className="font-medium text-gray-600 px-3">{booking.phone}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests
                    </label>
                    <textarea
                      value={editedTrip.specialRequests}
                      onChange={(e) => setEditedTrip({ ...editedTrip, specialRequests: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                      placeholder="Any special requests..."
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Additional Trips */}
            {isEditingTrip && customerTrips.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-300">
                <p className="text-xs font-semibold text-gray-700 mb-3">Other Trips for This Customer ({customerTrips.length})</p>
                <div className="space-y-3">
                  {customerTrips.map((trip: any) => (
                    <div key={trip.id} className="p-3 bg-white rounded-lg border border-gray-200">
                      <div className="grid md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <p className="text-gray-500">Trip ID</p>
                          <p className="font-medium">{trip.id}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Date & Time</p>
                          <p className="font-medium">{trip.pickupDate} at {trip.pickupTime}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Status</p>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            trip.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            trip.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            trip.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {trip.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-gray-500">Pickup</p>
                          <p className="font-medium truncate">{trip.pickupLocation}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Drop-off</p>
                          <p className="font-medium truncate">{trip.dropoffLocation}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Vehicle</p>
                          <p className="font-medium">{trip.vehicleType}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Loading state */}
            {isEditingTrip && isLoadingTrips && (
              <div className="mt-4 pt-4 border-t border-gray-300 text-center text-sm text-gray-500">
                Loading other trips...
              </div>
            )}
          </div>

          {/* Price & Details Form */}
          <div className="space-y-4">
            <h3 className="font-semibold text-[#0F4C3A] flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Quote & Confirmation Details
            </h3>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Price (USD) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="350.00"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Enter the final quoted price for this trip</p>
            </div>

            {/* Chauffeur Details */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chauffeur Name (Optional)
                </label>
                <input
                  type="text"
                  value={chauffeurName}
                  onChange={(e) => setChauffeurName(e.target.value)}
                  placeholder="John Smith"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chauffeur Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={chauffeurPhone}
                  onChange={(e) => setChauffeurPhone(e.target.value)}
                  placeholder="(202) 555-0123"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>
            </div>

            {/* Payment Instructions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Instructions
              </label>
              <textarea
                value={paymentInstructions}
                onChange={(e) => setPaymentInstructions(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              />
            </div>

            {/* Admin Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admin Notes (Internal - Not sent to customer)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Internal notes about this booking..."
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-gray-50 border-t flex flex-col gap-3">
          {/* Main Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSaveDetails}
              disabled={isSaving || isSendingEmail}
              variant="outline"
              className="flex-1 border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
            >
              <FileText className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Details Only'}
            </Button>
            
            {booking.status === 'pending' && (
              <Button
                onClick={handleConfirmAndSendEmail}
                disabled={isSaving || isSendingEmail || !price}
                className="flex-1 bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
              >
                <Send className="h-4 w-4 mr-2" />
                {isSendingEmail ? 'Confirming...' : 'Confirm & Send Email'}
              </Button>
            )}

            {booking.status === 'confirmed' && (
              <Button
                onClick={handleSendConfirmationEmail}
                disabled={isSaving || isSendingEmail || !price}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                <Mail className="h-4 w-4 mr-2" />
                {isSendingEmail ? 'Sending...' : 'Resend Confirmation Email'}
              </Button>
            )}
          </div>

          {/* Payment Features - Only show when payment collection is enabled */}
          {paymentEnabled && (
            <>
              {/* Stripe Charge Button */}
              {booking.paymentMethodId && booking.paymentStatus !== 'paid' && price && parseFloat(price) > 0 && (
                <div className="border-t border-gray-300 pt-3">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                    <div className="flex items-start gap-2">
                      <CreditCard className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold text-blue-900 mb-1">💳 Payment Method Saved</p>
                        <p className="text-blue-800">
                          Customer saved card ending in ****{booking.paymentMethodId.slice(-4)}.
                          Click below to charge ${parseFloat(price).toFixed(2)} to their card.
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={handleChargePayment}
                    disabled={isChargingPayment || isSaving || isSendingEmail}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    {isChargingPayment ? 'Processing Payment...' : `💳 Charge Card ($${parseFloat(price).toFixed(2)})`}
                  </Button>
                </div>
              )}

              {/* Payment Status - Already Paid */}
              {booking.paymentStatus === 'paid' && (
                <div className="border-t border-gray-300 pt-3">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
                    <CreditCard className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold text-green-900 mb-1">✅ Payment Received</p>
                      <p className="text-green-800">
                        ${booking.amountPaid?.toFixed(2) || parseFloat(price).toFixed(2)} charged on {new Date(booking.paidAt).toLocaleDateString()}
                        {booking.paymentIntentId && (
                          <span className="block text-xs text-green-700 mt-1">
                            Stripe Payment ID: {booking.paymentIntentId}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* No Payment Method Warning */}
              {!booking.paymentMethodId && booking.status === 'confirmed' && (
                <div className="border-t border-gray-300 pt-3">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                    <CreditCard className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold text-yellow-900 mb-1">⚠️ No Payment Method Saved</p>
                      <p className="text-yellow-800">
                        Customer did not provide card details. Payment must be collected manually (cash, card on pickup, or invoice).
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Additional Trip Modal */}
      <AddAdditionalTripModal
        customerInfo={{
          firstName: booking.firstName || '',
          lastName: booking.lastName || '',
          email: booking.email || '',
          phone: booking.phone || '',
        }}
        isOpen={showAdditionalTripModal}
        onClose={() => setShowAdditionalTripModal(false)}
        onSuccess={handleTripAdded}
      />
    </div>
  );
}