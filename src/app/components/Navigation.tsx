import { useState } from 'react';
import { Menu, X, Phone, User, LogOut, Calendar } from 'lucide-react';
import { useAuthSafe } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { MyBookings } from './MyBookings';
import { COMPANY_NAME, COMPANY_PHONE } from '../../config/company';

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showMyBookings, setShowMyBookings] = useState(false);
  const auth = useAuthSafe();
  
  const user = auth?.user || null;
  const isAuthenticated = auth?.isAuthenticated || false;
  const signOut = auth?.signOut || (async () => {});

  const handleAuthClick = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white z-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <span className="text-3xl tracking-wider">{COMPANY_NAME}</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#home" className="text-gray-700 hover:text-[#0F4C3A] transition-colors">
              Home
            </a>
            <a href="#services" className="text-gray-700 hover:text-[#0F4C3A] transition-colors">
              Services
            </a>
            <a href="#fleet" className="text-gray-700 hover:text-[#0F4C3A] transition-colors">
              Fleet
            </a>
            <a href="#about" className="text-gray-700 hover:text-[#0F4C3A] transition-colors">
              About Us
            </a>
            <a href="#contact" className="text-gray-700 hover:text-[#0F4C3A] transition-colors">
              Contact
            </a>
          </div>

          {/* Desktop Phone & Auth */}
          <div className="hidden md:flex items-center gap-3">
            <a href={`tel:${COMPANY_PHONE.replace(/[^0-9]/g, '')}`} className="flex items-center gap-2 text-gray-700 hover:text-[#0F4C3A] transition-colors border border-gray-300 px-4 py-2 rounded-md">
              <Phone className="h-4 w-4" />
              <span>{COMPANY_PHONE}</span>
            </a>
            
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-gray-700 px-3 py-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm">{user.name}</span>
                </div>
                <button
                  onClick={() => setShowMyBookings(true)}
                  className="flex items-center gap-2 text-gray-700 hover:text-[#0F4C3A] transition-colors border border-gray-300 px-4 py-2 rounded-md"
                >
                  <Calendar className="h-4 w-4" />
                  <span>My Bookings</span>
                </button>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-gray-700 hover:text-[#0F4C3A] transition-colors border border-gray-300 px-4 py-2 rounded-md"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAuthClick('signin')}
                  className="text-gray-700 hover:text-[#0F4C3A] transition-colors px-4 py-2"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleAuthClick('signup')}
                  className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white px-4 py-2 rounded-md transition-colors"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-[#0F4C3A] transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <a
              href="#home"
              className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </a>
            <a
              href="#services"
              className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              Services
            </a>
            <a
              href="#fleet"
              className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              Fleet
            </a>
            <a
              href="#about"
              className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              About Us
            </a>
            <a
              href="#contact"
              className="block px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMenuOpen(false)}
            >
              Contact
            </a>
            <a href={`tel:${COMPANY_PHONE.replace(/[^0-9]/g, '')}`} className="flex items-center gap-2 px-3 py-2 text-gray-700 border border-gray-300 rounded-md justify-center">
              <Phone className="h-4 w-4" />
              <span>{COMPANY_PHONE}</span>
            </a>
            
            {/* Mobile Auth Buttons */}
            <div className="pt-2 border-t border-gray-200 space-y-2">
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center gap-2 px-3 py-2 text-gray-700 bg-gray-50 rounded-md">
                    <User className="h-4 w-4" />
                    <span className="text-sm">{user.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      setShowMyBookings(true);
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>My Bookings</span>
                  </button>
                  <button
                    onClick={() => {
                      handleSignOut();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      handleAuthClick('signin');
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      handleAuthClick('signup');
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white rounded-md"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultMode={authMode}
      />

      {/* My Bookings Modal */}
      {isAuthenticated && user && (
        <MyBookings
          isOpen={showMyBookings}
          onClose={() => setShowMyBookings(false)}
          userEmail={user.email}
          userName={user.name || user.email.split('@')[0]}
        />
      )}
    </nav>
  );
}