import { useState, useEffect } from 'react';
import { FileText, Mail, CheckCircle, Car } from 'lucide-react';
import { getAppSettings } from '../services/settingsService';

export function HowItWorks() {
  const [paymentEnabled, setPaymentEnabled] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await getAppSettings();
        setPaymentEnabled(settings.paymentCollectionEnabled);
      } catch (error) {
        console.error('Error loading settings:', error);
        setPaymentEnabled(false); // Default to disabled on error
      }
    };
    loadSettings();
  }, []);

  const stepsWithPayment = [
    {
      number: '1',
      icon: FileText,
      title: 'Request Quote',
      description: 'Fill out our simple booking form with your trip details and payment information',
      detail: 'Your card is authorized (not charged)',
    },
    {
      number: '2',
      icon: Mail,
      title: 'Receive Custom Quote',
      description: 'Get a personalized price quote via email within 15-20 minutes',
      detail: 'During business hours (9 AM - 8 PM EST)',
    },
    {
      number: '3',
      icon: CheckCircle,
      title: 'Confirm & Pay',
      description: 'Review and accept the quoted price, then we charge your card',
      detail: 'Cancel anytime before confirmation',
    },
    {
      number: '4',
      icon: Car,
      title: 'Enjoy Your Ride',
      description: 'Your professional chauffeur arrives on time in a luxury vehicle',
      detail: 'Premium service guaranteed',
    },
  ];

  const stepsWithoutPayment = [
    {
      number: '1',
      icon: FileText,
      title: 'Request Quote',
      description: 'Fill out our simple booking form with your trip details',
      detail: 'Quick and easy online form',
    },
    {
      number: '2',
      icon: Mail,
      title: 'Receive Custom Quote',
      description: 'Get a personalized price quote via email within 15-20 minutes',
      detail: 'During business hours (9 AM - 8 PM EST)',
    },
    {
      number: '3',
      icon: CheckCircle,
      title: 'Confirm Booking',
      description: 'Review and confirm your reservation details',
      detail: 'Payment arranged separately',
    },
    {
      number: '4',
      icon: Car,
      title: 'Enjoy Your Ride',
      description: 'Your professional chauffeur arrives on time in a luxury vehicle',
      detail: 'Premium service guaranteed',
    },
  ];

  const steps = paymentEnabled ? stepsWithPayment : stepsWithoutPayment;

  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl mb-4">How It Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Simple, transparent booking process — from quote to arrival
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={index}
                className="relative group"
              >
                {/* Connector Line (hidden on mobile, visible from md up, not shown after last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-[#0F4C3A]/30 to-[#0F4C3A]/10 z-0" />
                )}

                {/* Card */}
                <div className="relative z-10 bg-[#F9F7F4] rounded-xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  {/* Number Badge */}
                  <div className="absolute -top-4 -left-4 h-12 w-12 rounded-full bg-gradient-to-br from-[#0F4C3A] to-[#0d3d2e] text-white flex items-center justify-center text-xl font-bold shadow-lg">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="mt-4 mb-4 h-12 w-12 rounded-lg bg-white flex items-center justify-center">
                    <Icon className="h-6 w-6 text-[#0F4C3A]" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold mb-2 text-[#0F4C3A]">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-700 mb-3 text-sm leading-relaxed">
                    {step.description}
                  </p>

                  {/* Detail */}
                  <p className="text-xs text-gray-500 italic">
                    {step.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Info Box - Only show when payment collection is enabled */}
        {paymentEnabled && (
          <div className="bg-gradient-to-br from-[#0F4C3A]/5 to-[#0F4C3A]/10 border-2 border-[#0F4C3A]/20 rounded-xl p-6 text-center">
            <h3 className="text-lg font-bold text-[#0F4C3A] mb-2">
              🔒 Secure & Transparent Payment Process
            </h3>
            <p className="text-gray-700 text-sm max-w-3xl mx-auto">
              We <strong>authorize</strong> your card when you book (not charge). After reviewing your request, we send you a custom quote.
              You only get charged after <strong>you confirm and approve</strong> the price. Cancel anytime before confirmation — no fees, no hassle.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                100% Secure via Stripe
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                No Hidden Fees
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                Cancel Anytime Before Confirmation
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
