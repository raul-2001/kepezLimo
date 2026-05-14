import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { RefreshCw, User, Mail, Phone, Calendar, MapPin, ShieldCheck, UserCheck, Edit, Trash2, UserPlus, X, AlertCircle } from 'lucide-react';
import { apiEndpoint, env } from '../../lib/env';

interface Customer {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  type: 'registered' | 'guest';
  createdAt?: string;
  emailVerified?: boolean;
  bookingCount?: number;
  lastBooking?: string;
  totalSpent?: number;
}

interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export function CustomerManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'registered' | 'guest'>('all');
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please sign in again.');
      }

      const response = await fetch(
        `${apiEndpoint}/customers`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load customers');
      }

      console.log('✅ Loaded customers:', data.customers);
      setCustomers(data.customers || []);
    } catch (err: any) {
      console.error('❌ Error loading customers:', err);
      setError(err.message || 'Failed to load customers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomer = async () => {
    setModalLoading(true);
    setModalError(null);

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please sign in again.');
      }

      if (!formData.name || !formData.email || !formData.password) {
        throw new Error('Name, email, and password are required');
      }

      const response = await fetch(
        `${apiEndpoint}/customers`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add customer');
      }

      console.log('✅ Customer added successfully');
      setShowAddModal(false);
      setFormData({ name: '', email: '', phone: '', password: '' });
      loadCustomers();
    } catch (err: any) {
      console.error('❌ Error adding customer:', err);
      setModalError(err.message || 'Failed to add customer');
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditCustomer = async () => {
    if (!selectedCustomer) return;

    setModalLoading(true);
    setModalError(null);

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please sign in again.');
      }

      const response = await fetch(
        `${apiEndpoint}/customers/${selectedCustomer.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            phone: formData.phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update customer');
      }

      console.log('✅ Customer updated successfully');
      setShowEditModal(false);
      setSelectedCustomer(null);
      setFormData({ name: '', email: '', phone: '', password: '' });
      loadCustomers();
    } catch (err: any) {
      console.error('❌ Error updating customer:', err);
      setModalError(err.message || 'Failed to update customer');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!selectedCustomer) return;

    setModalLoading(true);
    setModalError(null);

    try {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please sign in again.');
      }

      const response = await fetch(
        `${apiEndpoint}/customers/${selectedCustomer.id}`,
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
        throw new Error(data.error || 'Failed to delete customer');
      }

      console.log('✅ Customer deleted successfully');
      console.log(`📊 ${data.anonymizedBookings || 0} booking(s) were anonymized`);
      setShowDeleteModal(false);
      setSelectedCustomer(null);
      loadCustomers();
    } catch (err: any) {
      console.error('❌ Error deleting customer:', err);
      setModalError(err.message || 'Failed to delete customer');
    } finally {
      setModalLoading(false);
    }
  };

  const openEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name || '',
      email: customer.email,
      phone: customer.phone || '',
    });
    setModalError(null);
    setShowEditModal(true);
  };

  const openDeleteModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalError(null);
    setShowDeleteModal(true);
  };

  const openAddModal = () => {
    setFormData({ name: '', email: '', phone: '', password: '' });
    setModalError(null);
    setShowAddModal(true);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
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

  const filteredCustomers = customers.filter(customer => {
    if (filterType === 'all') return true;
    return customer.type === filterType;
  });

  const registeredCount = customers.filter(c => c.type === 'registered').length;
  const guestCount = customers.filter(c => c.type === 'guest').length;

  if (isLoading) {
    return (
      <Card className="p-8">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-[#0F4C3A]" />
          <span className="ml-3 text-lg">Loading customers...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-8 border-red-200 bg-red-50">
        <h2 className="text-2xl font-bold text-red-900 mb-4">Error Loading Customers</h2>
        <p className="text-red-800 mb-4">{error}</p>
        <Button
          onClick={loadCustomers}
          className="bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-gradient-to-br from-[#0F4C3A] to-[#0F4C3A]/80 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Customers</p>
              <p className="text-3xl font-bold mt-1">{customers.length}</p>
            </div>
            <User className="h-12 w-12 opacity-30" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Registered Users</p>
              <p className="text-3xl font-bold mt-1">{registeredCount}</p>
            </div>
            <ShieldCheck className="h-12 w-12 opacity-30" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-600 to-purple-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Guest Bookings</p>
              <p className="text-3xl font-bold mt-1">{guestCount}</p>
            </div>
            <UserCheck className="h-12 w-12 opacity-30" />
          </div>
        </Card>
      </div>

      {/* Filter and Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterType === 'all'
                ? 'bg-[#0F4C3A] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({customers.length})
          </button>
          <button
            onClick={() => setFilterType('registered')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterType === 'registered'
                ? 'bg-[#0F4C3A] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Registered ({registeredCount})
          </button>
          <button
            onClick={() => setFilterType('guest')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterType === 'guest'
                ? 'bg-[#0F4C3A] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Guests ({guestCount})
          </button>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={openAddModal}
            className="bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
          <Button
            onClick={loadCustomers}
            variant="outline"
            className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Customer List */}
      {filteredCustomers.length === 0 ? (
        <Card className="p-8 text-center">
          <User className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Customers Found</h2>
          <p className="text-gray-600">
            {filterType === 'all'
              ? 'No customers yet. They will appear here when bookings are made.'
              : `No ${filterType} customers found.`}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1 space-y-4">
                  {/* Header */}
                  <div className="flex items-start gap-3">
                    <div className={`p-3 rounded-full ${
                      customer.type === 'registered' 
                        ? 'bg-blue-100' 
                        : 'bg-purple-100'
                    }`}>
                      {customer.type === 'registered' ? (
                        <ShieldCheck className="h-6 w-6 text-blue-600" />
                      ) : (
                        <UserCheck className="h-6 w-6 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-semibold text-[#0F4C3A]">
                          {customer.name || 'No Name Provided'}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          customer.type === 'registered'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {customer.type === 'registered' ? '✓ Registered' : 'Guest'}
                        </span>
                        {customer.emailVerified && (
                          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">Customer ID: {customer.id.substring(0, 8)}...</p>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-[60px]">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{customer.email}</span>
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{customer.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      {customer.createdAt && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            Joined: {formatDate(customer.createdAt)}
                          </span>
                        </div>
                      )}
                      {customer.lastBooking && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            Last booking: {formatDate(customer.lastBooking)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  {(customer.bookingCount || customer.totalSpent) && (
                    <div className="flex items-center gap-6 text-sm pt-3 border-t pl-[60px]">
                      {customer.bookingCount !== undefined && (
                        <span className="text-gray-600">
                          📅 <span className="font-semibold">{customer.bookingCount}</span> booking{customer.bookingCount !== 1 ? 's' : ''}
                        </span>
                      )}
                      {customer.totalSpent !== undefined && customer.totalSpent > 0 && (
                        <span className="text-gray-600">
                          💰 <span className="font-semibold text-[#0F4C3A]">${customer.totalSpent}</span> total
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex lg:flex-col gap-2">
                  <Button
                    onClick={() => openEditModal(customer)}
                    variant="outline"
                    className="border-[#0F4C3A] text-[#0F4C3A] hover:bg-[#0F4C3A] hover:text-white flex-1 lg:flex-initial"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    onClick={() => openDeleteModal(customer)}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white flex-1 lg:flex-initial"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#0F4C3A]">Add New Customer</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{modalError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleAddCustomer}
                  disabled={modalLoading}
                  className="flex-1 bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
                >
                  {modalLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Customer
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowAddModal(false)}
                  disabled={modalLoading}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Edit Customer Modal */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#0F4C3A]">Edit Customer</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{modalError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleEditCustomer}
                  disabled={modalLoading}
                  className="flex-1 bg-[#0F4C3A] hover:bg-[#0F4C3A]/90 text-white"
                >
                  {modalLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Edit className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowEditModal(false)}
                  disabled={modalLoading}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-red-600">Delete Customer</h2>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{modalError}</p>
              </div>
            )}

            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-red-800 mb-2">
                  <strong>⚠️ Warning:</strong> This action cannot be undone.
                </p>
                <ul className="text-sm text-red-800 space-y-1 ml-4 list-disc">
                  <li>Customer account will be permanently deleted</li>
                  <li>Customer will no longer be able to log in</li>
                  {selectedCustomer.bookingCount && selectedCustomer.bookingCount > 0 ? (
                    <li className="font-semibold">
                      {selectedCustomer.bookingCount} existing booking(s) will be <span className="underline">anonymized</span> (not deleted) for record-keeping
                    </li>
                  ) : (
                    <li>No bookings to anonymize</li>
                  )}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-gray-700">
                  <strong>Customer:</strong> {selectedCustomer.name || 'No Name'}
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Email:</strong> {selectedCustomer.email}
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Type:</strong> {selectedCustomer.type === 'registered' ? 'Registered User' : 'Guest'}
                </p>
                {selectedCustomer.bookingCount !== undefined && selectedCustomer.bookingCount > 0 && (
                  <p className="text-sm text-gray-700">
                    <strong>Bookings:</strong> {selectedCustomer.bookingCount}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleDeleteCustomer}
                disabled={modalLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {modalLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Customer
                  </>
                )}
              </Button>
              <Button
                onClick={() => setShowDeleteModal(false)}
                disabled={modalLoading}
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