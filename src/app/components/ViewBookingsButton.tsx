import { useState } from 'react';
import { Button } from './ui/button';
import { apiEndpoint, env } from '../../lib/env';
import { useAuthSafe } from '../contexts/AuthContext';

export function ViewBookingsButton() {
  const [showDebugger, setShowDebugger] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const auth = useAuthSafe();
  
  // Only show debugger button if user is admin
  if (!auth?.isAdmin) {
    return null;
  }

  const fetchAllBookings = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get user's access token from localStorage
      const accessToken = localStorage.getItem('accessToken');
      
      if (!accessToken) {
        throw new Error('Not authenticated. Please sign in first.');
      }
      
      const response = await fetch(
        `${apiEndpoint}/bookings`,
        {
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
            'X-User-Token': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      const result = await response.json();
      setData(result.bookings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const checkSpecificBooking = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const bookingId = 'booking_1766697058709_h12w15g';
      const response = await fetch(
        `${apiEndpoint}/bookings/${bookingId}`,
        {
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      const result = await response.json();
      setData([result.booking]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-40">
        <Button
          onClick={() => setShowDebugger(!showDebugger)}
          variant={showDebugger ? "default" : "outline"}
          className={showDebugger ? "bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white shadow-lg" : "border-[#0F4C3A] text-[#0F4C3A] bg-white shadow-lg"}
        >
          {showDebugger ? '✖️ Close Debug' : '🔍 Check Database'}
        </Button>
      </div>

      {showDebugger && (
        <div className="fixed bottom-20 right-4 bg-white rounded-lg shadow-2xl p-6 max-w-2xl max-h-[80vh] overflow-auto z-50 border-2 border-[#0F4C3A]">
          <h3 className="text-xl font-bold mb-4 text-[#0F4C3A]">🔍 Database Debugger</h3>
          
          <div className="space-y-3 mb-4">
            <Button
              onClick={fetchAllBookings}
              disabled={loading}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e]"
            >
              {loading ? 'Loading...' : '📋 Fetch All Bookings from Database'}
            </Button>
            
            <Button
              onClick={checkSpecificBooking}
              disabled={loading}
              variant="outline"
              className="w-full border-[#0F4C3A] text-[#0F4C3A]"
            >
              🎯 Check Your Test Booking
            </Button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-300 rounded p-4 mb-4">
              <p className="text-red-800 font-semibold">❌ Error:</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          )}

          {data && (
            <div className="bg-green-50 border border-green-300 rounded p-4">
              <p className="text-green-800 font-semibold mb-2">
                ✅ Found {data.length} booking(s) in database:
              </p>
              <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-96">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}

          {!data && !error && !loading && (
            <div className="bg-blue-50 border border-blue-300 rounded p-4">
              <p className="text-blue-800">
                👆 Click a button above to query the database and see exactly what's stored
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}