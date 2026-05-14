import { useState, useEffect } from 'react';
import { X, Mail, Phone, User, MapPin, Calendar, MessageSquare, Plus, Trash2, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AddressAutocomplete } from './AddressAutocomplete';
import { createBooking } from '../services/bookingService';
import { useAuthSafe } from '../contexts/AuthContext';
import { getAppSettings } from '../services/settingsService';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  pickupLocation?: string;
  dateTime?: string;
  onBookingComplete?: (bookingId: string, email: string, name: string) => void;
}

export function QuoteModal({ isOpen, onClose, pickupLocation = '', dateTime = '', onBookingComplete }: QuoteModalProps) {
  const auth = useAuthSafe();
  const user = auth?.user || null;
  const isAuthenticated = auth?.isAuthenticated || false;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    pickup: '',
    dropoff: '',
    date: '',
    time: '',
    tripType: 'one-way',
    specialRequirements: ''
  });
  const [vehicles, setVehicles] = useState([
    { type: 'SUV', quantity: 1 } // Default to SUV
  ]);
  const [stops, setStops] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [submittedBookingId, setSubmittedBookingId] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submittedName, setSubmittedName] = useState('');
  const [enabledVehicles, setEnabledVehicles] = useState<string[]>(['SUV']); // Default to SUV only

  // Load vehicle settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await getAppSettings();
        const enabled: string[] = [];
        if (settings.vehicleTypes?.sedan) enabled.push('Sedan');
        if (settings.vehicleTypes?.suv) enabled.push('SUV');
        if (settings.vehicleTypes?.van) enabled.push('Van');
        const finalEnabled = enabled.length > 0 ? enabled : ['SUV']; // Default to SUV if none enabled
        setEnabledVehicles(finalEnabled);

        // Update default vehicle if current selection is not available
        if (finalEnabled.length > 0) {
          setVehicles([{ type: finalEnabled[0], quantity: 1 }]);
        }
      } catch (error) {
        console.error('Error loading vehicle settings:', error);
        setEnabledVehicles(['SUV']); // Default to SUV on error
        setVehicles([{ type: 'SUV', quantity: 1 }]);
      }
    };
    loadSettings();
  }, []);

  // Auto-fill user info if logged in
  useEffect(() => {
    if (isOpen && isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
      }));
    }
  }, [isOpen, isAuthenticated, user]);

  // Update form when props change
  useEffect(() => {
    if (isOpen && (pickupLocation || dateTime)) {
      const updates: any = { pickup: pickupLocation || '' };
      
      // Split dateTime if provided
      if (dateTime) {
        const [date, time] = dateTime.split('T');
        updates.date = date || '';
        updates.time = time || '';
      }
      
      setFormData(prev => ({
        ...prev,
        ...updates
      }));
    }
  }, [isOpen, pickupLocation, dateTime]);

  const addVehicle = () => {
    const defaultType = enabledVehicles.length > 0 ? enabledVehicles[0] : 'SUV';
    setVehicles([...vehicles, { type: defaultType, quantity: 1 }]);
  };

  const removeVehicle = (index: number) => {
    if (vehicles.length > 1) {
      setVehicles(vehicles.filter((_, i) => i !== index));
    }
  };

  const updateVehicle = (index: number, field: 'type' | 'quantity', value: string | number) => {
    const newVehicles = [...vehicles];
    newVehicles[index] = { ...newVehicles[index], [field]: value };
    setVehicles(newVehicles);
  };

  const addStop = () => {
    setStops([...stops, '']);
  };

  const removeStop = (index: number) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  const updateStop = (index: number, value: string) => {
    const newStops = [...stops];
    newStops[index] = value;
    setStops(newStops);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone || !formData.pickup || !formData.dropoff || !formData.date) {
      alert('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Split name into firstName and lastName
      const nameParts = formData.name.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' '); // Will be empty string if only one word

      // Send booking to Supabase
      const result = await createBooking({
        firstName,
        lastName,
        email: formData.email,
        phone: formData.phone,
        pickupLocation: formData.pickup,
        dropoffLocation: formData.dropoff,
        stops: stops.filter(stop => stop.trim() !== ''), // Only include non-empty stops
        pickupDate: formData.date,
        pickupTime: formData.time || '',
        service: formData.tripType,
        vehicleType: vehicles.map(v => `${v.type} (${v.quantity})`).join(', '),
        passengers: vehicles.reduce((sum, v) => sum + v.quantity, 0),
        specialRequests: formData.specialRequirements || 'None'
      });

      if (result.success) {
        // Store values BEFORE resetting
        const bookingEmail = formData.email;
        const bookingName = formData.name;

        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          pickup: '',
          dropoff: '',
          date: '',
          time: '',
          tripType: 'one-way',
          specialRequirements: ''
        });
        const defaultType = enabledVehicles.length > 0 ? enabledVehicles[0] : 'SUV';
        setVehicles([{ type: defaultType, quantity: 1 }]);
        setStops([]);
        
        // Close the quote modal
        onClose();

        // Call the onBookingComplete callback if provided
        if (onBookingComplete) {
          onBookingComplete(result.bookingId, bookingEmail, bookingName);
        }
      } else {
        alert(`Failed to submit quote request:\n${result.error}\n\nPlease try again or call us directly.`);
      }
    } catch (error) {
      console.error('Error submitting quote:', error);
      alert('An error occurred. Please try again or call us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl">Request a Quote</h2>
            <p className="text-gray-600">Get a personalized price estimate within 15-20 minutes</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Login prompt for guests */}
          {!isAuthenticated && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-sm text-blue-900">
                💡 <strong>Tip:</strong> Sign in or create an account to save your information for faster bookings in the future!
              </p>
            </div>
          )}
          
          {/* Authenticated user confirmation */}
          {isAuthenticated && user && (
            <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
              <p className="text-sm text-green-900">
                ✅ Booking as <strong>{user.name}</strong> ({user.email})
              </p>
            </div>
          )}

          {/* Contact Information */}
          <div>
            <h3 className="text-lg mb-4">Contact Information</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-600 mb-2 block">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-2 block">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-2 block">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="tel"
                    placeholder="(202) 555-0174"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Trip Details */}
          <div>
            <h3 className="text-lg mb-4">Trip Details</h3>
            <div className="space-y-4">
              {/* Pickup Location */}
              <div className="relative">
                <AddressAutocomplete
                  label="Pickup Location *"
                  value={formData.pickup}
                  onChange={(value) => setFormData({...formData, pickup: value})}
                  placeholder="e.g., Reagan National Airport"
                />
                {/* Visual connector */}
                {(stops.length > 0 || formData.dropoff) && (
                  <div className="absolute left-5 top-full w-0.5 h-4 bg-[#0F4C3A]/30" />
                )}
              </div>

              {/* Intermediate Stops */}
              {stops.map((stop, index) => (
                <div key={index} className="relative pl-6">
                  <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-[#0F4C3A]/30" />
                  <div className="absolute left-3 top-6 w-4 h-4 rounded-full bg-[#0F4C3A] text-white text-xs flex items-center justify-center z-10">
                    {index + 1}
                  </div>
                  <div className="flex gap-2 items-start">
                    <div className="flex-1">
                      <AddressAutocomplete
                        label={`Stop ${index + 1}`}
                        value={stop}
                        onChange={(value) => updateStop(index, value)}
                        placeholder="e.g., Pick up flowers"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStop(index)}
                      className="mt-7 p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove this stop"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  {index === stops.length - 1 && formData.dropoff && (
                    <div className="absolute left-5 top-full w-0.5 h-4 bg-[#0F4C3A]/30" />
                  )}
                </div>
              ))}

              {/* Add Stop Button */}
              <div className="pl-6">
                {stops.length > 0 && (
                  <div className="absolute left-5 top-0 w-0.5 h-6 bg-[#0F4C3A]/30" />
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addStop}
                  className="w-full border-dashed border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A]/5"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Stop
                </Button>
                {formData.dropoff && stops.length === 0 && (
                  <div className="absolute left-5 top-full w-0.5 h-4 bg-[#0F4C3A]/30" />
                )}
              </div>

              {/* Drop-off Location */}
              <div className="relative pl-6">
                {(stops.length > 0 || formData.pickup) && (
                  <div className="absolute left-5 -top-4 w-0.5 h-10 bg-[#0F4C3A]/30" />
                )}
                <div className="absolute left-3 top-6 w-4 h-4 rounded-full bg-[#0F4C3A] z-10" />
                <AddressAutocomplete
                  label="Drop-off Location *"
                  value={formData.dropoff}
                  onChange={(value) => setFormData({...formData, dropoff: value})}
                  placeholder="e.g., Downtown DC Hotel"
                />
              </div>

              {/* Date and Time */}
              <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Date *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Time *</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Trip Type */}
              <div>
                <label className="text-sm text-gray-600 mb-2 block">Trip Type</label>
                <select
                  value={formData.tripType}
                  onChange={(e) => setFormData({...formData, tripType: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                >
                  <option value="one-way">One-Way</option>
                  <option value="round-trip">Round-Trip</option>
                  <option value="hourly">Hourly (3hrs minimum)</option>
                  <option value="airport">Airport Transfer</option>
                  <option value="event">Special Event</option>
                  <option value="corporate">Corporate Account</option>
                </select>
                {stops.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    💡 Tip: For multiple stops, we recommend "Hourly" service
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Vehicle Selection */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">Vehicle Selection</h3>
              <span className="text-sm text-gray-600">
                Total: {vehicles.reduce((sum, v) => sum + v.quantity, 0)} {vehicles.reduce((sum, v) => sum + v.quantity, 0) === 1 ? 'car' : 'cars'}
              </span>
            </div>
            
            <div className="space-y-3">
              {vehicles.map((vehicle, index) => (
                <div key={index} className="flex gap-3 items-start p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1 grid md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-gray-600 mb-1 block">
                        Vehicle Type {index + 1} *
                      </label>
                      <select
                        value={vehicle.type}
                        onChange={(e) => updateVehicle(index, 'type', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent bg-white"
                        required
                      >
                        {enabledVehicles.includes('Sedan') && (
                          <option value="Sedan">Sedan (1-3 passengers, 2 bags)</option>
                        )}
                        {enabledVehicles.includes('SUV') && (
                          <option value="SUV">SUV (1-6 passengers, 5 bags)</option>
                        )}
                        {enabledVehicles.includes('Van') && (
                          <option value="Van">Van (Up to 14 passengers, 11 bags)</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm text-gray-600 mb-1 block">
                        Quantity *
                      </label>
                      <select
                        value={vehicle.quantity}
                        onChange={(e) => updateVehicle(index, 'quantity', parseInt(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent bg-white"
                        required
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {vehicles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVehicle(index)}
                      className="mt-7 p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove this vehicle"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={addVehicle}
              className="mt-3 w-full border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Another Vehicle Type
            </Button>
          </div>

          {/* Special Requirements */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Special Requirements (Optional)</label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <textarea
                placeholder="e.g., Child seat needed, extra luggage space, specific vehicle preferences..."
                value={formData.specialRequirements}
                onChange={(e) => setFormData({...formData, specialRequirements: e.target.value})}
                rows={4}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-[#F9F7F4] p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              💡 <strong>What happens next?</strong> Our team will review your request and send you a detailed quote with pricing options within 15-20 minutes during business hours (9 AM - 8 PM EST).
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Quote Request'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}