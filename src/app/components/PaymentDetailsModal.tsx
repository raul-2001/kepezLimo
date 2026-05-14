import { useState, useEffect } from 'react';
import { X, CreditCard, Lock } from 'lucide-react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { apiEndpoint, env } from '../../lib/env';

interface PaymentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  customerEmail: string;
  customerName: string;
}

function PaymentForm({ bookingId, customerEmail, onSuccess, onCancel }: {
  bookingId: string;
  customerEmail: string;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // Confirm the SetupIntent
      const { error, setupIntent } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: window.location.origin,
        },
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message || 'An error occurred');
        setIsProcessing(false);
        return;
      }

      if (setupIntent?.status === 'succeeded') {
        // Save payment method to booking
        const response = await fetch(`${apiEndpoint}/save-payment-method`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`
          },
          body: JSON.stringify({
            bookingId,
            paymentMethodId: setupIntent.payment_method,
          })
        });

        if (response.ok) {
          onSuccess();
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || 'Failed to save payment method');
          setIsProcessing(false);
        }
      }
    } catch (err) {
      console.error('Payment error:', err);
      setErrorMessage('An unexpected error occurred');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* How Payment Works - Detailed Explanation */}
      <div className="bg-gradient-to-br from-[#0F4C3A]/5 to-[#0F4C3A]/10 border-2 border-[#0F4C3A]/20 p-5 rounded-lg">
        <div className="flex items-start gap-3 mb-3">
          <Lock className="h-6 w-6 text-[#0F4C3A] mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-bold text-[#0F4C3A] text-base mb-2">🔒 How Payment Works</p>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#0F4C3A] min-w-[20px]">1.</span>
                <p><strong>Your card is authorized (not charged)</strong> - We securely save your payment details</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#0F4C3A] min-w-[20px]">2.</span>
                <p><strong>We send you a custom quote</strong> - Within 15-20 minutes via email</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#0F4C3A] min-w-[20px]">3.</span>
                <p><strong>You confirm the price</strong> - Accept or decline the quoted amount</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#0F4C3A] min-w-[20px]">4.</span>
                <p><strong>We charge your card</strong> - Only after you confirm and approve the quote</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-[#0F4C3A]/20 flex items-center gap-2 text-xs text-gray-600">
          <CreditCard className="h-4 w-4 text-[#0F4C3A]" />
          <p><strong>100% secure via Stripe</strong> • Cancel anytime before confirmation • No hidden fees</p>
        </div>
      </div>

      {/* Payment Element */}
      <div className="border border-gray-200 rounded-lg p-4">
        <PaymentElement />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-sm text-red-900">
          {errorMessage}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
          disabled={isProcessing}
        >
          Skip for Now
        </Button>
        <Button
          type="submit"
          className="flex-1 bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
          disabled={!stripe || isProcessing}
        >
          {isProcessing ? 'Saving...' : 'Save Payment Details'}
        </Button>
      </div>
    </form>
  );
}

export function PaymentDetailsModal({ 
  isOpen, 
  onClose, 
  bookingId, 
  customerEmail,
  customerName 
}: PaymentDetailsModalProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stripeInstance, setStripeInstance] = useState<Stripe | null>(null);

  // Fetch SetupIntent when modal opens
  useEffect(() => {
    if (isOpen && !clientSecret) {
      const fetchSetupIntent = async () => {
        try {
          const response = await fetch(`${apiEndpoint}/create-setup-intent`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${env.supabase.anonKey}`
            },
            body: JSON.stringify({
              bookingId,
              customerEmail,
              customerName
            })
          });

          const data = await response.json();
          
          if (data.clientSecret) {
            setClientSecret(data.clientSecret);
            const stripe = await loadStripe(data.publishableKey);
            setStripeInstance(stripe);
          }
        } catch (error) {
          console.error('Error fetching setup intent:', error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchSetupIntent();
    }
  }, [isOpen, clientSecret, bookingId, customerEmail, customerName]);

  if (!isOpen) return null;

  const handleSuccess = () => {
    alert(
      '✓ Payment Details Saved Successfully!\n\n' +
      'Thank you for providing your payment information.\n\n' +
      `We'll review your request and send you a detailed quote to ${customerEmail} within 15-20 minutes.\n\n` +
      'Your card will NOT be charged until you approve the quote.'
    );
    onClose();
  };

  const handleSkip = () => {
    if (confirm(
      'Skip Payment Details?\n\n' +
      'You can still receive a quote, but payment will need to be arranged separately.\n\n' +
      'Do you want to skip adding payment details?'
    )) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#0F4C3A]/10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-[#0F4C3A]" />
            </div>
            <div>
              <h2 className="text-2xl">Add Payment Details</h2>
              <p className="text-sm text-gray-600">Secure your booking (no charge yet)</p>
            </div>
          </div>
          <button
            onClick={handleSkip}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#0F4C3A] border-r-transparent"></div>
              <p className="mt-4 text-gray-600">Loading secure payment form...</p>
            </div>
          ) : clientSecret && stripeInstance ? (
            <Elements stripe={stripeInstance} options={{ clientSecret }}>
              <PaymentForm
                bookingId={bookingId}
                customerEmail={customerEmail}
                onSuccess={handleSuccess}
                onCancel={handleSkip}
              />
            </Elements>
          ) : (
            <div className="text-center py-12">
              <p className="text-red-600">Failed to load payment form. Please try again later.</p>
              <Button
                onClick={onClose}
                variant="outline"
                className="mt-4"
              >
                Close
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}