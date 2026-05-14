import { Phone } from 'lucide-react';
import { COMPANY_PHONE } from '../../config/company';

export function Footer() {
  return (
    <footer className="bg-white py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
      <div className="max-w-7xl mx-auto text-center">
        <a 
          href={`tel:${COMPANY_PHONE.replace(/[^0-9]/g, '')}`}
          className="inline-flex items-center gap-3 text-2xl text-gray-700 hover:text-[#0F4C3A] transition-colors"
        >
          <Phone className="h-6 w-6" />
          {COMPANY_PHONE}
        </a>
      </div>
    </footer>
  );
}