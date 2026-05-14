/**
 * 🏢 COMPANY CONFIGURATION
 * 
 * This file contains all company-specific branding and contact information.
 * Update these values to rebrand the entire application for any business.
 * 
 * ⚠️ IMPORTANT: This is frontend configuration only.
 * Backend configuration is handled via Supabase environment variables.
 */

export const COMPANY_CONFIG = {
  // Company Branding
  name: "KEPEZ",
  fullName: "KEPEZ Limousine Service",
  tagline: "Premium Chauffeur & Elite Black Car Services",
  serviceArea: "Virginia",
  
  // Contact Information
  email: "info@kepez-limo.com",
  phone: "(703) 459-0767",
  
  // Social Media (optional)
  social: {
    facebook: "",
    instagram: "",
    twitter: "",
    linkedin: "",
  },
  
  // Company Details
  foundedYear: 2024,
  fleetSize: "1",

  // About Text
  about: {
    mission: "Founded in 2024, KEPEZ Limousine Service began with a simple mission: to provide Virginia's most reliable and luxurious chauffeur service. Starting with one black Tesla Model Y, we are committed to delivering premium transportation with unmatched professionalism and comfort.",
    description: "We specialize in providing premium transportation services throughout Virginia, combining luxury, reliability, and professional service.",
  },
  
  // Business Hours
  hours: {
    weekday: "24/7 Service Available",
    weekend: "24/7 Service Available",
  },
  
  // Address (if needed)
  address: {
    street: "",
    city: "",
    state: "",
    zip: "",
  },
};

// Export individual values for convenience
export const COMPANY_NAME = COMPANY_CONFIG.name;
export const COMPANY_FULL_NAME = COMPANY_CONFIG.fullName;
export const COMPANY_EMAIL = COMPANY_CONFIG.email;
export const COMPANY_PHONE = COMPANY_CONFIG.phone;
export const SERVICE_AREA = COMPANY_CONFIG.serviceArea;