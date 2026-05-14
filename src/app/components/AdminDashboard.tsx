import { useState, useEffect } from 'react';
import { BookingDetailModal } from './BookingDetailModal';
import { CustomerManager } from './CustomerManager';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Calendar, User, MapPin, RefreshCw, Edit, AlertCircle, Shield, LogIn, Filter, X, Users, LayoutDashboard, Trash2, Settings } from 'lucide-react';
import { getAllBookings } from '../services/bookingService';
import { useAuthSafe } from '../contexts/AuthContext';
import { apiEndpoint, env } from '../../lib/env';
import { getAppSettings, updateAppSettings, AppSettings } from '../services/settingsService';

// Admin Dashboard - Bookings & Customer Management
// Updated: Removed FleetManager, Added CustomerManager
export function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [needsAdmin, setNeedsAdmin] = useState(false);
  const [adminDetails, setAdminDetails] = useState<AdminDetails | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'bookings' | 'customers' | 'settings'>('bookings');

  // Filter states
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'expired'>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  // Settings state
  const [appSettings, setAppSettings] = useState<AppSettings>({
    paymentCollectionEnabled: false,
    vehicleTypes: { sedan: false, suv: true, van: false }
  });
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  
  const auth = useAuthSafe();
  const user = auth?.user;

  useEffect(() => {
    // Check if user is signed in before trying to load bookings
    const checkAuthAndLoad = async () => {
      const savedToken = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');

      console.log('🔍 AdminDashboard - Checking authentication:', {
        hasToken: !!savedToken,
        hasUser: !!savedUser,
        authUser: !!user,
      });

      // If no token or user, show sign-in prompt immediately
      if (!savedToken || !savedUser) {
        console.log('❌ No token or user found - showing sign-in prompt');
        setTokenExpired(true);
        setError('Please sign in to access the Admin Dashboard.');
        setIsLoading(false);
        return;
      }

      // Token exists, try to load bookings
      loadBookings();
    };

    checkAuthAndLoad();
  }, []);

  // Load app settings
  useEffect(() => {
    const loadSettings = async () => {
      setIsLoadingSettings(true);
      try {
        const settings = await getAppSettings();
        setAppSettings(settings);
      } catch (error) {
        console.error('Error loading settings:', error);
        // Keep default settings on error
      }
      setIsLoadingSettings(false);
    };

    loadSettings();
  }, []);

  const loadBookings = async () => {
    setIsLoading(true);
    setError(null);
    setTokenExpired(false);
    setNeedsAdmin(false);
    setAdminDetails(null);
    
    console.log('📥 Loading bookings...');
    
    const result = await getAllBookings();
    
    if (result.success && result.bookings) {
      console.log(`✅ Loaded ${result.bookings.length} bookings`);
      setBookings(result.bookings);
    } else {
      if (result.tokenExpired) {
        console.error('❌ Token expired - clearing auth data');
        setTokenExpired(true);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('expiresAt');
        setError(result.error || 'Your session has expired. Please sign in again.');
      } else if (result.needsAdmin) {
        console.error('❌ Not admin - showing access required message');
        setNeedsAdmin(true);
        setAdminDetails(result.adminDetails || null);
        setError(result.error || 'Admin access required to view bookings.');
      } else {
        console.error('❌ Error loading bookings:', result.error);
        setError(result.error || 'Failed to load bookings');
      }
    }
    
    setIsLoading(false);
  };

  const handleSignIn = () => {
    if (auth?.setShowAuthModal) {
      auth.setShowAuthModal(true);
    }
  };

  const openDevTools = () => {
    // Trigger the developer tools
    window.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'D',
      shiftKey: true,
      ctrlKey: true,
      bubbles: true
    }));
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowDetailModal(true);
  };

  const handleDeleteClick = (booking: Booking) => {
    setBookingToDelete(booking);
    setDeleteError(null);
    setShowDeleteModal(true);
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    const success = await updateAppSettings(appSettings);

    if (success) {
      alert('✓ Settings saved successfully!');
    } else {
      alert('❌ Failed to save settings. Please make sure you are signed in as an admin.');
    }

    setIsSavingSettings(false);
  };

  const handleDeleteBooking = async () => {
    if (!bookingToDelete) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please sign in again.');
      }

      const response = await fetch(
        `${apiEndpoint}/bookings/${bookingToDelete.id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete booking');
      }

      console.log('✅ Booking deleted successfully');
      setShowDeleteModal(false);
      setBookingToDelete(null);
      loadBookings(); // Reload the bookings list
    } catch (err: any) {
      console.error('❌ Error deleting booking:', err);
      setDeleteError(err.message || 'Failed to delete booking');
    } finally {
      setIsDeleting(false);
    }
  };

  // Check if a booking is expired (pickup date is in the past)
  const isBookingExpired = (booking: Booking) => {
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return false; // Don't mark completed or cancelled bookings as expired
    }
    try {
      const pickupDate = new Date(booking.pickupDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset to start of day for fair comparison
      return pickupDate < today;
    } catch {
      return false;
    }
  };

  const getStatusColor = (status: string, isExpired: boolean = false) => {
    if (isExpired) {
      return 'bg-gray-200 text-gray-700 border-gray-400';
    }
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (timeStr: string) => {
    try {
      if (timeStr.includes('AM') || timeStr.includes('PM')) {
        return timeStr;
      }
      const [hours, minutes] = timeStr.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  // Get unique months from bookings for filter dropdown
  const getAvailableMonths = () => {
    const months = new Set<string>();
    bookings.forEach(booking => {
      try {
        const date = new Date(booking.pickupDate);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthYear);
      } catch (e) {
        // Skip invalid dates
      }
    });
    return Array.from(months).sort().reverse();
  };

  // Format month for display
  const formatMonth = (monthYear: string) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  // Filter bookings based on selected filters
  const filteredBookings = bookings.filter(booking => {
    const expired = isBookingExpired(booking);

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'expired') {
        // Show only expired bookings
        if (!expired) {
          return false;
        }
      } else {
        // For other status filters, check the actual status and exclude expired ones
        if (expired || booking.status !== statusFilter) {
          return false;
        }
      }
    }

    // Month filter
    if (monthFilter !== 'all') {
      try {
        const bookingDate = new Date(booking.pickupDate);
        const bookingMonthYear = `${bookingDate.getFullYear()}-${String(bookingDate.getMonth() + 1).padStart(2, '0')}`;
        if (bookingMonthYear !== monthFilter) {
          return false;
        }
      } catch (e) {
        return false;
      }
    }

    return true;
  });

  // Clear all filters
  const clearFilters = () => {
    setStatusFilter('all');
    setMonthFilter('all');
  };

  // Check if any filters are active
  const hasActiveFilters = statusFilter !== 'all' || monthFilter !== 'all';

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Card className="p-8">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-8 w-8 animate-spin text-[#0F4C3A]" />
            <span className="ml-3 text-lg">Loading bookings...</span>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#0F4C3A] mb-2">Admin Dashboard 🎛️</h1>
        <p className="text-gray-600">Most Powerful Admin Control Panel</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'bookings'
                ? 'text-[#0F4C3A] border-b-2 border-[#0F4C3A] bg-[#F9F7F4]'
                : 'text-gray-600 hover:text-[#0F4C3A] hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard className="inline h-5 w-5 mr-2" />
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'customers'
                ? 'text-[#0F4C3A] border-b-2 border-[#0F4C3A] bg-[#F9F7F4]'
                : 'text-gray-600 hover:text-[#0F4C3A] hover:bg-gray-50'
            }`}
          >
            <Users className="inline h-5 w-5 mr-2" />
            Customers
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === 'settings'
                ? 'text-[#0F4C3A] border-b-2 border-[#0F4C3A] bg-[#F9F7F4]'
                : 'text-gray-600 hover:text-[#0F4C3A] hover:bg-gray-50'
            }`}
          >
            <Settings className="inline h-5 w-5 mr-2" />
            Settings
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'customers' ? (
        <CustomerManager />
      ) : activeTab === 'settings' ? (
        <div className="space-y-6">
          {/* Settings Header */}
          <Card className="p-6 bg-gradient-to-br from-[#0F4C3A]/5 to-[#0F4C3A]/10">
            <div className="flex items-center gap-3 mb-2">
              <Settings className="h-8 w-8 text-[#0F4C3A]" />
              <div>
                <h2 className="text-2xl font-bold text-[#0F4C3A]">Application Settings</h2>
                <p className="text-sm text-gray-600">Configure global app behavior and features</p>
              </div>
            </div>
          </Card>

          {/* Payment Collection Toggle */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">Payment Collection</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    appSettings.paymentCollectionEnabled
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {appSettings.paymentCollectionEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Control whether the Stripe payment modal appears after customers complete their bookings.
                </p>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-sm font-semibold text-blue-900 mb-2">How This Works:</p>
                  <ul className="text-sm text-blue-800 space-y-1.5 ml-4 list-disc">
                    <li><strong>When Enabled:</strong> After booking, customers are prompted to add their credit card. Cards are authorized (not charged) and saved for later charging via admin dashboard.</li>
                    <li><strong>When Disabled:</strong> Customers complete bookings without payment collection. You can manually arrange payment separately.</li>
                  </ul>
                </div>

                <div className={`border rounded-lg p-4 ${
                  appSettings.paymentCollectionEnabled
                    ? 'bg-yellow-50 border-yellow-300'
                    : 'bg-gray-50 border-gray-300'
                }`}>
                  <p className="text-sm font-semibold mb-1">
                    {appSettings.paymentCollectionEnabled ? '⚠️ Payment Collection is ON' : 'ℹ️ Payment Collection is OFF'}
                  </p>
                  <p className="text-sm text-gray-700">
                    {appSettings.paymentCollectionEnabled
                      ? 'New bookings will trigger the Stripe payment modal to collect customer card details.'
                      : 'New bookings will complete without payment collection. Cards will not be saved.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t">
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={appSettings.paymentCollectionEnabled}
                    onChange={(e) => setAppSettings({ ...appSettings, paymentCollectionEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-8 bg-gray-300 rounded-full peer-checked:bg-[#0F4C3A] transition-colors"></div>
                  <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                </div>
                <span className="font-medium text-gray-900">
                  {appSettings.paymentCollectionEnabled ? 'Payment Collection Enabled' : 'Payment Collection Disabled'}
                </span>
              </label>

              <Button
                onClick={handleSaveSettings}
                disabled={isSavingSettings}
                className="ml-auto bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
              >
                {isSavingSettings ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Settings'
                )}
              </Button>
            </div>
          </Card>

          {/* Vehicle Type Management */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">Fleet Availability</h3>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  Control which vehicle types are displayed and available for booking on your website.
                </p>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-sm font-semibold text-blue-900 mb-2">How This Works:</p>
                  <ul className="text-sm text-blue-800 space-y-1.5 ml-4 list-disc">
                    <li><strong>When Enabled:</strong> Vehicle type appears in the fleet section, booking forms, and quote modals.</li>
                    <li><strong>When Disabled:</strong> Vehicle type is completely hidden from customers.</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* Sedan Toggle */}
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                    S
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Luxury Sedan</p>
                    <p className="text-sm text-gray-600">1-3 passengers • 2 bags</p>
                  </div>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={appSettings.vehicleTypes.sedan}
                      onChange={(e) => setAppSettings({
                        ...appSettings,
                        vehicleTypes: { ...appSettings.vehicleTypes, sedan: e.target.checked }
                      })}
                      className="sr-only peer"
                    />
                    <div className="w-14 h-8 bg-gray-300 rounded-full peer-checked:bg-[#0F4C3A] transition-colors"></div>
                    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                  </div>
                  <span className="font-medium text-gray-900">
                    {appSettings.vehicleTypes.sedan ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>

              {/* SUV Toggle */}
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold">
                    U
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Luxury SUV</p>
                    <p className="text-sm text-gray-600">1-4 passengers • 5 bags</p>
                  </div>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={appSettings.vehicleTypes.suv}
                      onChange={(e) => setAppSettings({
                        ...appSettings,
                        vehicleTypes: { ...appSettings.vehicleTypes, suv: e.target.checked }
                      })}
                      className="sr-only peer"
                    />
                    <div className="w-14 h-8 bg-gray-300 rounded-full peer-checked:bg-[#0F4C3A] transition-colors"></div>
                    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                  </div>
                  <span className="font-medium text-gray-900">
                    {appSettings.vehicleTypes.suv ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>

              {/* Van Toggle */}
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    V
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Sprinter Van</p>
                    <p className="text-sm text-gray-600">Up to 14 passengers • 11 bags</p>
                  </div>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={appSettings.vehicleTypes.van}
                      onChange={(e) => setAppSettings({
                        ...appSettings,
                        vehicleTypes: { ...appSettings.vehicleTypes, van: e.target.checked }
                      })}
                      className="sr-only peer"
                    />
                    <div className="w-14 h-8 bg-gray-300 rounded-full peer-checked:bg-[#0F4C3A] transition-colors"></div>
                    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                  </div>
                  <span className="font-medium text-gray-900">
                    {appSettings.vehicleTypes.van ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t">
                <Button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
                >
                  {isSavingSettings ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Fleet Settings'
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : (
      <>
      {/* Original bookings content */}
      {error && (tokenExpired || needsAdmin) ? (
        <Card className="p-8 border-red-200 bg-red-50">
          <h2 className="text-2xl font-bold text-red-900 mb-4">Error Loading Bookings</h2>
          <p className="text-red-800 mb-4">{error}</p>
          
          {tokenExpired ? (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="space-y-3">
                  <p className="text-sm text-blue-900 font-medium">
                    🔒 Authentication Required
                  </p>
                  <p className="text-sm text-blue-800">
                    {!localStorage.getItem('accessToken') 
                      ? "You are not signed in. Please sign in to access the admin dashboard."
                      : "Your session has expired. Please sign in again to continue."}
                  </p>
                  <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
                    <p className="font-semibold mb-1">Quick Setup Guide:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Sign in with your admin email (info@kepez-limo.com)</li>
                      <li>If you don't have an account, create one first</li>
                      <li>Make sure your email is in ADMIN_NOTIFICATION_EMAILS</li>
                    </ol>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleSignIn}
                  className="bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
                <Button
                  onClick={openDevTools}
                  variant="outline"
                  className="border-gray-300"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Diagnostic Tools
                </Button>
              </div>
            </div>
          ) : needsAdmin ? (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-yellow-900 mb-2">Admin Access Required</p>
                    <p className="text-sm text-yellow-800 mb-3">
                      {user ? (
                        <>
                          You are signed in as <strong>{user.email}</strong>, but this account does not have admin privileges.
                        </>
                      ) : (
                        "You need to sign in with an admin account to view bookings."
                      )}
                    </p>
                    {adminDetails && (
                      <div className="text-sm text-yellow-800 space-y-1">
                        <p><strong>Admin Emails Configured:</strong> {adminDetails.configuredAdmins || 0}</p>
                        {adminDetails.details && <p className="text-xs">{adminDetails.details}</p>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={openDevTools}
                  className="bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Open Diagnostic Tools (Ctrl+Shift+D)
                </Button>
                {user && (
                  <Button
                    onClick={handleSignIn}
                    variant="outline"
                    className="border-[#0F4C3A] text-[#0F4C3A]"
                  >
                    Switch Account
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <Button 
              onClick={loadBookings}
              className="bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="p-8 text-center">
          <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Bookings Yet</h2>
          <p className="text-gray-600">New bookings will appear here when customers make reservations.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Filters Section */}
          <Card className="p-4 bg-[#F9F7F4]">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4 text-[#0F4C3A]" />
              <h3 className="font-semibold text-[#0F4C3A]">Filters</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="ml-auto text-sm text-gray-600 hover:text-[#0F4C3A] flex items-center gap-1"
                >
                  <X className="h-3 w-3" />
                  Clear All
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'confirmed' | 'expired')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              {/* Month Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Month
                </label>
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                >
                  <option value="all">All Months</option>
                  {getAvailableMonths().map(month => (
                    <option key={month} value={month}>
                      {formatMonth(month)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Filter Summary */}
            {hasActiveFilters && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-semibold text-[#0F4C3A]">{filteredBookings.length}</span> of {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </Card>

          <div className="flex justify-between items-center mb-6">
            <p className="text-gray-600">
              {hasActiveFilters ? (
                <>
                  Showing: <span className="font-semibold text-[#0F4C3A]">{filteredBookings.length}</span> booking{filteredBookings.length !== 1 ? 's' : ''}
                  {` (filtered from ${bookings.length} total)`}
                </>
              ) : (
                <>
                  Total bookings: <span className="font-semibold text-[#0F4C3A]">{bookings.length}</span>
                </>
              )}
            </p>
            <Button
              onClick={loadBookings}
              variant="outline"
              className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {filteredBookings.length === 0 ? (
            <Card className="p-8 text-center">
              <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Bookings Match Filters</h2>
              <p className="text-gray-600 mb-4">Try adjusting your filters to see more results.</p>
              <Button
                onClick={clearFilters}
                variant="outline"
                className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
              >
                Clear Filters
              </Button>
            </Card>
          ) : (
            filteredBookings.map((booking) => {
              const expired = isBookingExpired(booking);
              const displayStatus = expired ? 'Expired' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1);

              return (
              <Card key={booking.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-[#0F4C3A]">
                            {booking.serviceType}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status, expired)}`}>
                            {displayStatus}
                          </span>
                        </div>
                        <p className="text-gray-600">{booking.vehicleType}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <User className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">{booking.userName}</p>
                            <p className="text-sm text-gray-600">{booking.userEmail}</p>
                            <p className="text-sm text-gray-600">{booking.userPhone}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Calendar className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">{formatDate(booking.pickupDate)}</p>
                            <p className="text-sm text-gray-600">{formatTime(booking.pickupTime)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div className="text-sm">
                            <p className="font-medium">Pickup</p>
                            <p className="text-gray-600">{booking.pickupLocation}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div className="text-sm">
                            <p className="font-medium">Drop-off</p>
                            <p className="text-gray-600">{booking.dropoffLocation}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-gray-600 pt-2 border-t">
                      <span>👥 {booking.passengers} passenger{booking.passengers !== 1 ? 's' : ''}</span>
                      <span>🧳 {booking.luggage} luggage</span>
                      <span className="font-semibold text-[#0F4C3A]">
                        ${booking.estimatedPrice}
                      </span>
                    </div>
                  </div>

                  <div className="flex lg:flex-col gap-2">
                    <Button
                      onClick={() => handleViewDetails(booking)}
                      variant="outline"
                      className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white flex-1 lg:flex-initial"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                    <Button
                      onClick={() => handleDeleteClick(booking)}
                      variant="outline"
                      className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white flex-1 lg:flex-initial"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
            })
          )}
        </div>
      )}
      </>
      )}
      
      {/* Booking Detail Modal - Always render for bookings tab */}
      {selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedBooking(null);
          }}
          onUpdate={loadBookings}
        />
      )}

      {/* Delete Booking Confirmation Modal */}
      {showDeleteModal && bookingToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-red-600">Delete Booking</h2>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-gray-500 hover:text-gray-700"
                disabled={isDeleting}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {deleteError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{deleteError}</p>
              </div>
            )}

            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-red-800 mb-2">
                  <strong>⚠️ Warning:</strong> This action cannot be undone!
                </p>
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mt-3">
                  <p className="text-sm font-semibold text-yellow-900 mb-2">💡 What Happens When You Delete a Booking:</p>
                  <ul className="text-sm text-yellow-800 space-y-1.5 ml-4 list-disc">
                    <li><strong>Booking record:</strong> Permanently removed from the database</li>
                    <li><strong>Customer notification:</strong> Cancellation email will be automatically sent to the customer</li>
                    <li><strong>Customer stats:</strong> Booking count and total spending will be recalculated</li>
                    <li><strong>Revenue tracking:</strong> Financial reports will reflect the deletion</li>
                    <li><strong>Payment records:</strong> Associated payment data will also be deleted</li>
                  </ul>
                  <p className="text-sm text-yellow-800 mt-3 font-semibold">
                    ⚡ Important: If the customer is a guest and this is their only booking, they will disappear from the customer list entirely.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-gray-900 mb-3">Booking Details:</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-600">Customer</p>
                    <p className="font-medium text-gray-900">{bookingToDelete.userName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{bookingToDelete.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Service</p>
                    <p className="font-medium text-gray-900">{bookingToDelete.serviceType}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Vehicle</p>
                    <p className="font-medium text-gray-900">{bookingToDelete.vehicleType}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pickup Date</p>
                    <p className="font-medium text-gray-900">{formatDate(bookingToDelete.pickupDate)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Price</p>
                    <p className="font-medium text-[#0F4C3A]">${bookingToDelete.estimatedPrice}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Status</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(bookingToDelete.status, isBookingExpired(bookingToDelete))}`}>
                      {isBookingExpired(bookingToDelete) ? 'Expired' : bookingToDelete.status.charAt(0).toUpperCase() + bookingToDelete.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-gray-600">Booking ID</p>
                    <p className="font-mono text-xs text-gray-900">{bookingToDelete.id.substring(0, 16)}...</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleDeleteBooking}
                disabled={isDeleting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Yes, Delete Booking
                  </>
                )}
              </Button>
              <Button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}