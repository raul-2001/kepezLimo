import { Plane, Briefcase, Heart, Clock, Users, Navigation } from 'lucide-react';
import { Card } from './ui/card';
import { COMPANY_PHONE } from '../../config/company';

const services = [
  {
    icon: Plane,
    title: 'Airport Transfers',
    description: 'Reliable pickup and drop-off service to all major airports. Flight tracking included for peace of mind.',
    features: ['Flight tracking', 'Meet & greet service', 'Luggage assistance']
  },
  {
    icon: Briefcase,
    title: 'Corporate Travel',
    description: 'Professional transportation for business meetings, conferences, and corporate events.',
    features: ['Executive vehicles', 'Flexible scheduling', 'Corporate billing']
  },
  {
    icon: Navigation,
    title: 'Intercity Services',
    description: 'Long-distance luxury travel between cities with comfort and reliability throughout your journey.',
    features: ['Multi-city routes', 'Rest stops included', 'Comfortable long-distance travel']
  },
  {
    icon: Heart,
    title: 'Special Events',
    description: 'Make your special day memorable with our luxury transportation for weddings, proms, and celebrations.',
    features: ['Wedding packages', 'Red carpet service', 'Champagne available']
  },
  {
    icon: Clock,
    title: 'Hourly Service',
    description: 'Book our chauffeur service by the hour for multiple stops, shopping trips, or city tours.',
    features: ['Flexible itinerary', 'Wait time included', 'Professional chauffeur']
  },
  {
    icon: Users,
    title: 'Group Transportation',
    description: 'Spacious vans and buses for group travel, corporate outings, and family gatherings.',
    features: ['Up to 14 passengers', 'Ample luggage space', 'Comfortable seating']
  }
];

export function Services() {
  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl mb-4">Our Services</h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Premium chauffeur services tailored to your needs. Whether it's business or pleasure, we've got you covered.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card key={index} className="p-6 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-14 h-14 bg-[#0F4C3A] rounded-full flex items-center justify-center mb-4">
                  <Icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-4">{service.description}</p>
                <ul className="space-y-2">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-[#0F4C3A]">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <p className="text-lg text-gray-600 mb-4">
            Need a custom service package? We're here to help.
          </p>
          <a 
            href={`tel:${COMPANY_PHONE.replace(/[^0-9]/g, '')}`}
            className="inline-block bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white px-8 py-3 rounded-md transition-colors"
          >
            Call {COMPANY_PHONE}
          </a>
        </div>
      </div>
    </section>
  );
}