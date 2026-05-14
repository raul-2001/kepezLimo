import { useState } from 'react';
import { Button } from './ui/button';
import { Shield, X } from 'lucide-react';
import { AdminDashboard } from './AdminDashboard';
import { useAuthSafe } from '../contexts/AuthContext';

export function AdminDashboardButton() {
  const [showDashboard, setShowDashboard] = useState(false);
  const auth = useAuthSafe();

  // If auth context is not available or user is not admin, don't render
  if (!auth || !auth.isAuthenticated || !auth.isAdmin) {
    return null;
  }

  return (
    <>
      {/* Floating Admin Button */}
      <div className="fixed bottom-4 left-4 z-40">
        <Button
          onClick={() => setShowDashboard(!showDashboard)}
          className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white shadow-lg flex items-center gap-2"
        >
          <Shield className="h-4 w-4" />
          Admin Dashboard
        </Button>
      </div>

      {/* Full-Screen Admin Dashboard Overlay */}
      {showDashboard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Header */}
            <div className="bg-[#0F4C3A] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                <h2 className="text-xl font-semibold">Admin Dashboard</h2>
              </div>
              <button
                onClick={() => setShowDashboard(false)}
                className="hover:bg-white/20 p-2 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Dashboard Content */}
            <div className="flex-1 overflow-auto p-6">
              <AdminDashboard />
            </div>
          </div>
        </div>
      )}
    </>
  );
}