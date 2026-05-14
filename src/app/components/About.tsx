import { Award, Users, Clock, Shield } from "lucide-react";
import { Card } from './ui/card';
import { COMPANY_CONFIG } from "../../config/company";

const values = [
  {
    icon: Shield,
    title: 'Safety First',
    description: 'All vehicles maintained to the highest standards with comprehensive insurance coverage.'
  },
  {
    icon: Award,
    title: 'Professional Excellence',
    description: 'Experienced, licensed chauffeurs trained in hospitality and defensive driving.'
  },
  {
    icon: Clock,
    title: 'Punctuality',
    description: 'We value your time. Our drivers arrive early and get you there on schedule.'
  },
  {
    icon: Users,
    title: 'Customer Care',
    description: '24/7 customer support and personalized service for every ride.'
  }
];

const stats = [
  { number: '2024', label: 'Established' },
  { number: '1', label: 'Premium Vehicle' },
  { number: '24/7', label: 'Service Available' },
  { number: '100%', label: 'Commitment to Excellence' }
];

export function About() {
  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F9F7F4]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl mb-4">About {COMPANY_CONFIG.name}</h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            Excellence in luxury transportation since {COMPANY_CONFIG.foundedYear}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-[#0F4C3A] mb-2">{stat.number}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Story */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="text-2xl mb-4">Our Story</h3>
            <p>
              {COMPANY_CONFIG.about.mission}
            </p>
          </div>
          <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
              alt="Fairfax, Virginia"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Values */}
        <div>
          <h3 className="text-3xl text-center mb-12">Our Values</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <Card key={index} className="p-6 border-0 shadow-lg text-center">
                  <div className="w-14 h-14 bg-[#0F4C3A] rounded-full flex items-center justify-center mb-4 mx-auto">
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <h4 className="text-lg mb-2">{value.title}</h4>
                  <p className="text-sm text-gray-600">{value.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}