import { useState, useEffect } from "react";
import { Calendar, MapPin, Users, Clock, Mail, Phone, Car, CheckCircle, Shield } from "lucide-react";
import { COMPANY_NAME, SERVICE_AREA } from "../../config/company";
import { Button } from './ui/button';
import { Card } from './ui/card';
import { QuoteModal } from './QuoteModal';
import { PaymentDetailsModal } from './PaymentDetailsModal';
import { AddressAutocomplete } from './AddressAutocomplete';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';
import { getAppSettings } from '../services/settingsService';

export function Hero() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    pickup: '',
    dropoff: '',
    date: '',
    time: '',
    vehicleType: 'Vehicle Type'
  });
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentBookingId, setPaymentBookingId] = useState('');
  const [paymentEmail, setPaymentEmail] = useState('');
  const [paymentName, setPaymentName] = useState('');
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

        // Auto-select first available vehicle if current selection is not available
        if (finalEnabled.length > 0 && !finalEnabled.includes(formData.vehicleType) && formData.vehicleType !== 'Vehicle Type') {
          setFormData(prev => ({ ...prev, vehicleType: finalEnabled[0] }));
        }
      } catch (error) {
        console.error('Error loading vehicle settings:', error);
        setEnabledVehicles(['SUV']); // Default to SUV on error
      }
    };
    loadSettings();
  }, []);

  const scrollToFleet = () => {
    const element = document.getElementById('fleet');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.firstName || !formData.email || !formData.phone || !formData.pickup || !formData.dropoff || !formData.date || !formData.time || formData.vehicleType === 'Vehicle Type') {
      alert('Please fill in all required fields to book your ride.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${apiEndpoint}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.supabase.anonKey}`
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          pickupLocation: formData.pickup,
          dropoffLocation: formData.dropoff,
          pickupDate: formData.date,
          pickupTime: formData.time,
          vehicleType: formData.vehicleType,
          service: 'Chauffeur Service'
        })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setBookingId(data.bookingId);
        setShowSuccess(true);
        setPaymentBookingId(data.bookingId);

        // Check if payment collection is enabled
        try {
          const settings = await getAppSettings();
          // Open payment modal only if payment collection is enabled
          if (settings.paymentCollectionEnabled) {
            setPaymentEmail(formData.email);
            setPaymentName(`${formData.firstName} ${formData.lastName}`.trim());
            setShowPaymentModal(true);
          }
        } catch (error) {
          console.error('Error checking payment settings:', error);
          // Don't show payment modal on error (safe default)
        }

        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          pickup: '',
          dropoff: '',
          date: '',
          time: '',
          vehicleType: 'Vehicle Type'
        });
      } else {
        alert(`Failed to book your ride: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error booking ride:', error);
      alert('Failed to book your ride. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="home" className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 bg-[#F9F7F4]">
      <QuoteModal 
        isOpen={isQuoteModalOpen} 
        onClose={() => setIsQuoteModalOpen(false)}
        onBookingComplete={(bookingId, email, name) => {
          setPaymentBookingId(bookingId);
          setPaymentEmail(email);
          setPaymentName(name);
          setShowPaymentModal(true);
        }}
      />
      <PaymentDetailsModal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        bookingId={paymentBookingId}
        customerEmail={paymentEmail}
        customerName={paymentName}
      />
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Content and Form */}
          <div>
            <h1 className="text-5xl lg:text-6xl mb-4">
              Premium Chauffeur<br />& Elite Black Car Services
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Luxury Transportation in {SERVICE_AREA}
            </p>

            {/* CTA Buttons */}
            <div className="flex gap-4 mb-12">
              <Button onClick={scrollToFleet} size="lg" className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white px-8">
                Book a Ride
              </Button>
              <Button onClick={() => setIsQuoteModalOpen(true)} size="lg" variant="outline" className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white px-8">
                Get a Quote
              </Button>
            </div>

            {/* Booking Form */}
            <Card className="p-6 shadow-xl border-0">
              <form onSubmit={handleSubmit} className="grid gap-4">
                {/* Contact Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Location Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <AddressAutocomplete
                    label="Pickup Location"
                    value={formData.pickup}
                    onChange={(value) => setFormData({...formData, pickup: value})}
                    placeholder="Pickup Location"
                  />
                  <AddressAutocomplete
                    label="Drop-off Location"
                    value={formData.dropoff}
                    onChange={(value) => setFormData({...formData, dropoff: value})}
                    placeholder="Drop-off Location"
                  />
                </div>

                {/* Date & Vehicle Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="date"
                      placeholder="Date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    />
                  </div>
                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <select
                      value={formData.vehicleType}
                      onChange={(e) => setFormData({...formData, vehicleType: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent appearance-none"
                    >
                      <option>Vehicle Type</option>
                      {enabledVehicles.map(vehicle => (
                        <option key={vehicle}>{vehicle}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Time Field */}
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="time"
                    placeholder="Time"
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  />
                </div>

                {/* Submit Button */}
                <Button type="submit" disabled={isSubmitting} className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white py-6 disabled:opacity-50 disabled:cursor-not-allowed">
                  {isSubmitting ? 'Submitting...' : 'Book a Ride'}
                </Button>
                
                {/* Success Message */}
                {showSuccess && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-green-900 mb-1">Booking Confirmed!</h4>
                        <p className="text-sm text-green-800 mb-2">
                          Thank you for choosing {COMPANY_NAME}. Your booking has been received.
                        </p>
                        <div className="text-xs text-green-700 bg-white px-3 py-2 rounded border border-green-200">
                          <strong>Booking ID:</strong> {bookingId}
                        </div>
                        <p className="text-xs text-green-700 mt-2">
                          A confirmation email has been sent to your email address with all the details.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </Card>
          </div>

          {/* Right Side - Image */}
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1735620731955-b047a7122892?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibGFjayUyMGNhZGlsbGFjJTIwZXNjYWxhZGV8ZW58MXx8fHwxNzY2NDQxNDI1fDA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Luxury Vehicle"
              className="w-full h-auto rounded-lg"
            />
          </div>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
              <Shield className="h-6 w-6 text-[#0F4C3A]" />
            </div>
            <div>
              <div className="text-gray-900">Licensed</div>
              <div className="text-gray-900">& Insured</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
              <Car className="h-6 w-6 text-[#0F4C3A]" />
            </div>
            <div>
              <div className="text-gray-900">Professional</div>
              <div className="text-gray-900">Chauffeurs</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
              <Clock className="h-6 w-6 text-[#0F4C3A]" />
            </div>
            <div>
              <div className="text-gray-900">On-Time</div>
              <div className="text-gray-900">Guarantee</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}