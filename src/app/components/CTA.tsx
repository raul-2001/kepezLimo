import { Button } from './ui/button';
import { QuoteModal } from './QuoteModal';
import { PaymentDetailsModal } from './PaymentDetailsModal';
import { useState } from 'react';
import { getAppSettings } from '../services/settingsService';
import { SERVICE_AREA } from '../../config/company';

export function CTA() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentBookingId, setPaymentBookingId] = useState('');
  const [paymentEmail, setPaymentEmail] = useState('');
  const [paymentName, setPaymentName] = useState('');

  const handleBookNow = () => {
    const element = document.getElementById('home');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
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
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl mb-4">
          Ready to Experience Luxury?<br />Book Your Ride Today
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Experience premium chauffeur service in {SERVICE_AREA}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={handleBookNow} size="lg" className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white px-8">
            Book Now
          </Button>
          <Button onClick={() => setIsQuoteModalOpen(true)} size="lg" variant="outline" className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white px-8">
            Get a Quote
          </Button>
        </div>
      </div>
    </section>
  );
}