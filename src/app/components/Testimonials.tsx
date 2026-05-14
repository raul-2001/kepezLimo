import { useState } from 'react';
import { Star } from "lucide-react";
import { COMPANY_NAME } from "../../config/company";

export function Testimonials() {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Corporate Executive",
      rating: 5,
      text: "Exceptional service! The chauffeur was punctual, professional, and the vehicle was immaculate. KEPEZ has become my go-to for all business travel.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
    },
    {
      name: "Michael Chen",
      role: "Wedding Client",
      rating: 5,
      text: "Made our special day even more memorable. The luxury sedan was perfect, and the driver went above and beyond to ensure everything was flawless.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
    },
    {
      name: "Emily Rodriguez",
      role: "Frequent Traveler",
      rating: 5,
      text: "Reliable airport transfers every time. Never had to worry about being late. The booking process is seamless and the pricing is transparent.",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop"
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F9F7F4]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl mb-4">What Our Clients Say</h2>
          <p className="text-gray-600 text-lg">Trusted by hundreds of satisfied customers</p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
            >
              {/* Rating Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-[#0F4C3A] text-[#0F4C3A]" />
                ))}
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>

              {/* Client Info */}
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-[#0F4C3A]">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}