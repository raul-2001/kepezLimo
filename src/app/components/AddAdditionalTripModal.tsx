import { useState } from 'react';
import { Button } from './ui/button';
import { X, Plus, Calendar, MapPin } from 'lucide-react';
import { createAdminBooking } from '../services/bookingService';

interface AddAdditionalTripModalProps {
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddAdditionalTripModal({ customerInfo, isOpen, onClose, onSuccess }: AddAdditionalTripModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [tripData, setTripData] = useState({
    pickupLocation: '',
    dropoffLocation: '',
    pickupDate: '',
    pickupTime: '09:00',
    vehicleType: 'Executive Sedan',
    service: 'Point to Point',
    passengers: '1',
    specialRequests: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const bookingData = {
        firstName: customerInfo.firstName,
        lastName: customerInfo.lastName,
        email: customerInfo.email,
        phone: customerInfo.phone,
        pickupLocation: tripData.pickupLocation,
        dropoffLocation: tripData.dropoffLocation,
        pickupDate: tripData.pickupDate,
        pickupTime: tripData.pickupTime,
        vehicleType: tripData.vehicleType,
        service: tripData.service,
        passengers: tripData.passengers,
        specialRequests: tripData.specialRequests || 'None',
      };

      const result = await createAdminBooking(bookingData);

      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: '✅ Additional trip created successfully!' 
        });
        
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      } else {
        setMessage({ 
          type: 'error', 
          text: `❌ Failed to create trip: ${result.error}` 
        });
      }
    } catch (error) {
      console.error('Error creating additional trip:', error);
      setMessage({ 
        type: 'error', 
        text: '❌ An error occurred while creating the trip.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
      setMessage(null);
      setTripData({
        pickupLocation: '',
        dropoffLocation: '',
        pickupDate: '',
        pickupTime: '09:00',
        vehicleType: 'Executive Sedan',
        service: 'Point to Point',
        passengers: '1',
        specialRequests: '',
      });
    }
  };

  if (!isOpen) return null;

  // Get today's date in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#0F4C3A] text-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl mb-1 flex items-center gap-2">
              <Plus className="h-6 w-6" />
              Add Additional Trip
            </h2>
            <p className="text-sm opacity-90">
              For: {customerInfo.firstName} {customerInfo.lastName}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="hover:bg-white/20 p-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6">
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

          {/* Customer Info (Read-only) */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-[#0F4C3A] mb-3">Customer Information</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Name</p>
                <p className="font-medium">{customerInfo.firstName} {customerInfo.lastName}</p>
              </div>
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-medium">{customerInfo.email}</p>
              </div>
              <div>
                <p className="text-gray-600">Phone</p>
                <p className="font-medium">{customerInfo.phone}</p>
              </div>
            </div>
          </div>

          {/* Trip Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-[#0F4C3A] flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Trip Details
            </h3>

            {/* Locations */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Location *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={tripData.pickupLocation}
                    onChange={(e) => setTripData({ ...tripData, pickupLocation: e.target.value })}
                    placeholder="Enter pickup address"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Drop-off Location *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={tripData.dropoffLocation}
                    onChange={(e) => setTripData({ ...tripData, dropoffLocation: e.target.value })}
                    placeholder="Enter drop-off address"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Date *
                </label>
                <input
                  type="date"
                  required
                  min={today}
                  value={tripData.pickupDate}
                  onChange={(e) => setTripData({ ...tripData, pickupDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Time *
                </label>
                <input
                  type="time"
                  required
                  value={tripData.pickupTime}
                  onChange={(e) => setTripData({ ...tripData, pickupTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>
            </div>

            {/* Vehicle & Service */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Type *
                </label>
                <select
                  required
                  value={tripData.vehicleType}
                  onChange={(e) => setTripData({ ...tripData, vehicleType: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                >
                  <option value="Executive Sedan">Executive Sedan</option>
                  <option value="Luxury SUV">Luxury SUV</option>
                  <option value="Passenger Van">Passenger Van</option>
                  <option value="Stretch Limousine">Stretch Limousine</option>
                  <option value="Executive Sprinter">Executive Sprinter</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type *
                </label>
                <select
                  required
                  value={tripData.service}
                  onChange={(e) => setTripData({ ...tripData, service: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                >
                  <option value="Point to Point">Point to Point</option>
                  <option value="Hourly Service">Hourly Service</option>
                  <option value="Airport Transfer">Airport Transfer</option>
                  <option value="Intercity">Intercity</option>
                </select>
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Passengers *
              </label>
              <input
                type="number"
                required
                min="1"
                max="20"
                value={tripData.passengers}
                onChange={(e) => setTripData({ ...tripData, passengers: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              />
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests (Optional)
              </label>
              <textarea
                value={tripData.specialRequests}
                onChange={(e) => setTripData({ ...tripData, specialRequests: e.target.value })}
                rows={3}
                placeholder="Any special requests or notes..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              />
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-6 bg-gray-50 border-t flex gap-3">
          <Button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            variant="outline"
            className="flex-1 border-gray-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Creating Trip...' : 'Create Trip'}
          </Button>
        </div>
      </div>
    </div>
  );
}
