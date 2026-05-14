import { useState, useEffect } from 'react';
import { Users, Briefcase, Check } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { QuoteModal } from './QuoteModal';
import { PaymentDetailsModal } from './PaymentDetailsModal';
import { ImageWithFallback } from './ui-helpers/ImageWithFallback';
import { getAppSettings } from '../services/settingsService';

const vehicles = [
  {
    category: 'Sedan',
    name: 'Luxury Sedan',
    passengers: '1-3',
    bags: '2',
    image: 'https://images.unsplash.com/photo-1758216383800-7023ee8ed42b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBzZWRhbiUyMGNhcnxlbnwxfHx8fDE3Njc5MDgzODB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    imagePosition: 'center 85%',
    features: ['Wi-Fi', 'Water', 'Chargers', 'Climate'],
  },
  {
    category: 'SUV',
    name: 'Luxury SUV',
    passengers: '1-4',
    bags: '5',
    image: 'https://images.unsplash.com/photo-1767749995450-7b63ab7cd4fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBTVVYlMjB2ZWhpY2xlfGVufDF8fHx8MTc2ODAyMzIyOXww&ixlib=rb-4.1.0&q=80&w=1080',
    imagePosition: 'center 15%',
    features: ['Wi-Fi', 'Water', 'Entertainment', 'Extra Space'],
  },
  {
    category: 'Van',
    name: 'Sprinter Van',
    passengers: 'Up to 14',
    bags: '11',
    image: 'https://images.unsplash.com/photo-1656426630273-ca84171a2010?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZXJjZWRlcyUyMHNwcmludGVyJTIwdmFufGVufDF8fHx8MTc2ODAyMzIyOXww&ixlib=rb-4.1.0&q=80&w=1080',
    imagePosition: 'center 50%',
    features: ['Wi-Fi', 'Water', 'Premium Sound', 'Group Seating'],
  },
];

export function Fleet() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentBookingId, setPaymentBookingId] = useState('');
  const [paymentEmail, setPaymentEmail] = useState('');
  const [paymentName, setPaymentName] = useState('');
  const [enabledVehicles, setEnabledVehicles] = useState<string[]>(['SUV']); // Default to SUV only

  const handleSelectVehicle = (vehicleName: string) => {
    setSelectedVehicle(vehicleName);
    setIsQuoteModalOpen(true);
  };

  // Load vehicle settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await getAppSettings();
        const enabled: string[] = [];
        if (settings.vehicleTypes?.sedan) enabled.push('Sedan');
        if (settings.vehicleTypes?.suv) enabled.push('SUV');
        if (settings.vehicleTypes?.van) enabled.push('Van');
        setEnabledVehicles(enabled.length > 0 ? enabled : ['SUV']); // Default to SUV if none enabled
      } catch (error) {
        console.error('Error loading vehicle settings:', error);
        setEnabledVehicles(['SUV']); // Default to SUV on error
      }
    };
    loadSettings();
  }, []);

  // Filter vehicles based on settings
  const availableVehicles = vehicles.filter(vehicle =>
    enabledVehicles.includes(vehicle.category)
  );

  return (
    <section id="fleet" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl mb-3">Compare Our Fleet</h2>
          <p className="text-gray-600 text-lg">Choose the perfect vehicle for your journey</p>
        </div>

        {/* Comparison Table */}
        {availableVehicles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No vehicles available at the moment. Please check back later.</p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <div className={`grid gap-6 min-w-[900px] ${
            availableVehicles.length === 1 ? 'grid-cols-1 max-w-md mx-auto' :
            availableVehicles.length === 2 ? 'grid-cols-2' :
            'grid-cols-3'
          }`}>
            {availableVehicles.map((vehicle, index) => (
              <Card key={index} className={`overflow-hidden border-2 transition-all ${
                selectedVehicle === vehicle.name 
                  ? 'border-[#0F4C3A] shadow-2xl scale-105' 
                  : 'border-gray-200 shadow-lg hover:shadow-xl'
              }`}>
                {/* Image */}
                <div className="relative h-56">
                  <ImageWithFallback
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: vehicle.imagePosition }}
                  />
                  {selectedVehicle === vehicle.name && (
                    <div className="absolute top-4 right-4 bg-[#0F4C3A] text-white px-3 py-1 rounded-full text-sm font-bold">
                      SELECTED
                    </div>
                  )}
                </div>

                <CardContent className="p-6">
                  {/* Vehicle Name */}
                  <div className="text-center mb-6">
                    <div className="text-sm text-[#0F4C3A] font-semibold mb-1">{vehicle.category}</div>
                    <h3 className="text-2xl font-bold">{vehicle.name}</h3>
                  </div>

                  {/* Specs */}
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between py-3 border-b border-gray-200">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="h-5 w-5 text-[#0F4C3A]" />
                        <span className="text-sm font-medium">Passengers</span>
                      </div>
                      <span className="font-bold text-gray-900">{vehicle.passengers}</span>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-200">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Briefcase className="h-5 w-5 text-[#0F4C3A]" />
                        <span className="text-sm font-medium">Luggage</span>
                      </div>
                      <span className="font-bold text-gray-900">{vehicle.bags} Bags</span>
                    </div>

                    {/* Features */}
                    <div className="pt-2">
                      <div className="text-xs font-semibold text-gray-500 mb-3 uppercase">Included</div>
                      <div className="grid grid-cols-2 gap-2">
                        {vehicle.features.map((feature, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                            <span className="text-xs text-gray-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Book Button */}
                  <Button 
                    onClick={() => handleSelectVehicle(vehicle.name)}
                    className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white py-6"
                  >
                    Select Vehicle
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        )}

        {/* Why Choose Us */}
        <div className="mt-16 bg-[#F9F7F4] rounded-2xl p-8">
          <h3 className="text-2xl text-center mb-8">Why Choose Our Service?</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0F4C3A] mb-2">100%</div>
              <div className="text-sm text-gray-600">Licensed & Insured</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0F4C3A] mb-2">24/7</div>
              <div className="text-sm text-gray-600">Available Service</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0F4C3A] mb-2">5★</div>
              <div className="text-sm text-gray-600">Customer Rating</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0F4C3A] mb-2">10+</div>
              <div className="text-sm text-gray-600">Years Experience</div>
            </div>
          </div>
        </div>
      </div>

      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        onBookingComplete={async (bookingId, email, name) => {
          setPaymentBookingId(bookingId);
          setPaymentEmail(email);
          setPaymentName(name);

          // Check if payment collection is enabled
          try {
            const settings = await getAppSettings();
            if (settings.paymentCollectionEnabled) {
              setShowPaymentModal(true);
            }
          } catch (error) {
            console.error('Error checking payment settings:', error);
            // Don't show payment modal on error (safe default)
          }
        }}
      />
      <PaymentDetailsModal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        bookingId={paymentBookingId}
        customerEmail={paymentEmail}
        customerName={paymentName}
      />
    </section>
  );
}