import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { COMPANY_PHONE, COMPANY_EMAIL } from '../../config/company';
import { apiEndpoint, env } from '../../lib/env';
import { Button } from './ui/button';
import { Card } from './ui/card';

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${apiEndpoint}/contact`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error('Failed to send message:', data);
        alert(`Failed to send message: ${data.error || 'Unknown error'}\n\nPlease try calling us directly at ${COMPANY_PHONE}`);
        setIsSubmitting(false);
        setIsError(true);
        return;
      }

      alert(`Thank you for contacting us, ${formData.name}!\n\nWe've received your message and will respond within 24 hours.\n\nFor immediate assistance, please call ${COMPANY_PHONE}.`);
      setFormData({ name: '', email: '', phone: '', message: '' });
      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      console.error('Error sending message:', error);
      alert(`Failed to send message. Please try calling us directly at ${COMPANY_PHONE}`);
      setIsSubmitting(false);
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl mb-4">Contact Us</h2>
          <p className="text-gray-600 text-lg">
            Have questions? We're here to help. Reach out to our team.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <h3 className="text-2xl mb-6">Get in Touch</h3>
            
            <div className="space-y-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#0F4C3A] rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="h-6 w-6 text-[#0F4C3A]" />
                </div>
                <div>
                  <div className="font-semibold mb-1">Phone</div>
                  <a href={`tel:${COMPANY_PHONE.replace(/[^0-9]/g, '')}`} className="text-gray-600 hover:text-[#0F4C3A]">
                    {COMPANY_PHONE}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#F9F7F4] rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="h-6 w-6 text-[#0F4C3A]" />
                </div>
                <div>
                  <div className="font-semibold mb-1">Email</div>
                  <a href={`mailto:${COMPANY_EMAIL}`} className="text-gray-600 hover:text-[#0F4C3A]">
                    {COMPANY_EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#0F4C3A] rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold mb-1">Office</div>
                  <div className="text-gray-600">
                    1210 Polo Drive<br />
                    Fairfax, Virginia, 22033
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#0F4C3A] rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold mb-1">Hours</div>
                  <div className="text-gray-600">
                    Office: Mon-Fri, 8:00 AM - 6:00 PM<br />
                    Service: 24/7 Available
                  </div>
                </div>
              </div>
            </div>

            {/* Map Placeholder */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="h-64 bg-gray-200 relative">
                <img
                  src="https://images.unsplash.com/photo-1693478240355-c7f9aa837064?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxVUyUyMENhcGl0b2wlMjBidWlsZGluZyUyMFdhc2hpbmd0b258ZW58MXx8fHwxNzY2NzE4MTE1fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Fairfax, Virginia Location"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-[#0F4C3A]/20 flex items-center justify-center">
                  <div className="bg-white px-6 py-3 rounded-lg shadow-lg">
                    <div className="font-semibold text-[#0F4C3A]">📍 Fairfax, VA</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <div>
            <Card className="p-8 border-0 shadow-lg">
              <h3 className="text-2xl mb-6">Send us a Message</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    placeholder="Your name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    placeholder="(202) 555-0174"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                    placeholder="How can we help you?"
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white py-6"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}