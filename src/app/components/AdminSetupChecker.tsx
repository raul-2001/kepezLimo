import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, X } from 'lucide-react';
import { useAuthSafe } from '../contexts/AuthContext';
import { apiEndpoint, env } from '../../lib/env';
import { ServerHealthCheck } from './ServerHealthCheck';

interface AdminSetupCheckerProps {
  onClose?: () => void;
}

export function AdminSetupChecker({ onClose }: AdminSetupCheckerProps) {
  const auth = useAuthSafe();
  const [isChecking, setIsChecking] = useState(false);
  const [envCheck, setEnvCheck] = useState<any>(null);

  const checkSetup = async () => {
    setIsChecking(true);
    const checks: any = {
      localStorage: {
        accessToken: !!localStorage.getItem('accessToken'),
        user: !!localStorage.getItem('user'),
        userEmail: null,
        userRole: null,
      },
      auth: {
        isAuthenticated: auth?.isAuthenticated || false,
        isAdmin: auth?.isAdmin || false,
        userEmail: auth?.user?.email || null,
        userRole: auth?.user?.role || null,
      },
      backend: {
        reachable: false,
        adminEmails: null,
        error: null,
      },
    };

    // Parse localStorage user
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        checks.localStorage.userEmail = user.email;
        checks.localStorage.userRole = user.role;
      } catch (e) {
        console.error('Failed to parse user from localStorage:', e);
      }
    }

    // Check backend
    try {
      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch(`${apiEndpoint}/bookings`, {
        headers: {
          'Authorization': `Bearer ${env.supabase.anonKey}`,
          ...(accessToken && { 'X-User-Token': `Bearer ${accessToken}` }),
        },
      });

      checks.backend.reachable = true;
      const data = await response.json();

      if (!response.ok) {
        checks.backend.error = data.error || 'Unknown error';
        
        // Try to extract admin emails count from error message
        const match = data.error?.match(/Configured admins: (\d+)/);
        if (match) {
          checks.backend.adminEmails = parseInt(match[1]);
        }
      } else {
        checks.backend.success = true;
        checks.backend.bookingsCount = data.bookings?.length || 0;
      }
    } catch (error) {
      checks.backend.error = error instanceof Error ? error.message : 'Network error';
    }

    setEnvCheck(checks);
    setIsChecking(false);
  };

  const getStatusIcon = (status: boolean) => {
    return status ? (
      <CheckCircle className="h-5 w-5 text-green-600" />
    ) : (
      <XCircle className="h-5 w-5 text-red-600" />
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Server Health Check */}
      <div className="mb-6">
        <ServerHealthCheck />
      </div>

      <Card className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Admin Dashboard Setup Checker</h2>
            <p className="text-gray-600">
              This tool helps diagnose admin dashboard access issues
            </p>
          </div>
          <Button
            onClick={checkSetup}
            disabled={isChecking}
            className="bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
          >
            {isChecking ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Run Check
              </>
            )}
          </Button>
        </div>

        {!envCheck ? (
          <div className="text-center py-12 text-gray-500">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Click "Run Check" to diagnose your admin setup</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* LocalStorage Check */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                📦 LocalStorage (Browser)
              </h3>
              <div className="space-y-2 ml-6">
                <div className="flex items-center justify-between">
                  <span>Access Token</span>
                  {getStatusIcon(envCheck.localStorage.accessToken)}
                </div>
                <div className="flex items-center justify-between">
                  <span>User Data</span>
                  {getStatusIcon(envCheck.localStorage.user)}
                </div>
                {envCheck.localStorage.userEmail && (
                  <div className="text-sm text-gray-600 mt-2">
                    <div>Email: <code className="bg-gray-100 px-2 py-1 rounded">{envCheck.localStorage.userEmail}</code></div>
                    <div className="mt-1">Role: <code className="bg-gray-100 px-2 py-1 rounded">{envCheck.localStorage.userRole || 'unknown'}</code></div>
                  </div>
                )}
              </div>
            </div>

            {/* Auth Context Check */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                🔐 Auth Context (React)
              </h3>
              <div className="space-y-2 ml-6">
                <div className="flex items-center justify-between">
                  <span>Is Authenticated</span>
                  {getStatusIcon(envCheck.auth.isAuthenticated)}
                </div>
                <div className="flex items-center justify-between">
                  <span>Is Admin</span>
                  {getStatusIcon(envCheck.auth.isAdmin)}
                </div>
                {envCheck.auth.userEmail && (
                  <div className="text-sm text-gray-600 mt-2">
                    <div>Email: <code className="bg-gray-100 px-2 py-1 rounded">{envCheck.auth.userEmail}</code></div>
                    <div className="mt-1">Role: <code className="bg-gray-100 px-2 py-1 rounded">{envCheck.auth.userRole || 'unknown'}</code></div>
                  </div>
                )}
              </div>
            </div>

            {/* Backend Check */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                🖥️ Backend (Supabase Edge Functions)
              </h3>
              <div className="space-y-2 ml-6">
                <div className="flex items-center justify-between">
                  <span>Server Reachable</span>
                  {getStatusIcon(envCheck.backend.reachable)}
                </div>
                {envCheck.backend.adminEmails !== null && (
                  <div className="flex items-center justify-between">
                    <span>Admin Emails Configured</span>
                    <span className="text-sm">
                      {envCheck.backend.adminEmails > 0 ? (
                        <span className="text-green-600 flex items-center gap-2">
                          {envCheck.backend.adminEmails} admin(s) <CheckCircle className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="text-red-600 flex items-center gap-2">
                          0 admins <XCircle className="h-4 w-4" />
                        </span>
                      )}
                    </span>
                  </div>
                )}
                {envCheck.backend.success && (
                  <div className="flex items-center justify-between">
                    <span>Can Access Bookings</span>
                    {getStatusIcon(true)}
                  </div>
                )}
                {envCheck.backend.error && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm">
                    <div className="font-semibold text-red-900 mb-1">Backend Error:</div>
                    <div className="text-red-700">{envCheck.backend.error}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Diagnosis */}
            <div className="border-t pt-6 mt-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                🔍 Diagnosis
              </h3>
              <div className="ml-6 space-y-3">
                {!envCheck.localStorage.accessToken && (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-yellow-900">Not Logged In</div>
                        <div className="text-sm text-yellow-800 mt-1">
                          You need to sign in with an admin account. Click "Sign In" in the navigation.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {envCheck.localStorage.accessToken && envCheck.localStorage.userRole !== 'admin' && (
                  <div className="bg-red-50 border border-red-200 p-4 rounded">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-red-900">Not an Admin Account</div>
                        <div className="text-sm text-red-800 mt-1">
                          Your account email (<code className="bg-red-100 px-1 rounded">{envCheck.localStorage.userEmail}</code>) 
                          is not in the <code className="bg-red-100 px-1 rounded">ADMIN_NOTIFICATION_EMAILS</code> list.
                        </div>
                        <div className="text-sm text-red-800 mt-2">
                          <strong>Solution:</strong> Either:
                          <ol className="list-decimal ml-4 mt-1">
                            <li>Add your email to ADMIN_NOTIFICATION_EMAILS in Supabase Edge Functions secrets</li>
                            <li>Or create a new account with an email that's already in the admin list</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {envCheck.backend.adminEmails === 0 && (
                  <div className="bg-red-50 border border-red-200 p-4 rounded">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-red-900">No Admin Emails Configured</div>
                        <div className="text-sm text-red-800 mt-1">
                          The <code className="bg-red-100 px-1 rounded">ADMIN_NOTIFICATION_EMAILS</code> environment 
                          variable is empty or not set.
                        </div>
                        <div className="text-sm text-red-800 mt-2">
                          <strong>Solution:</strong> Set ADMIN_NOTIFICATION_EMAILS in Supabase Edge Functions with your admin emails 
                          (comma-separated, no spaces).
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {envCheck.localStorage.userRole === 'admin' && envCheck.backend.success && (
                  <div className="bg-green-50 border border-green-200 p-4 rounded">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-green-900">✓ Everything is Working!</div>
                        <div className="text-sm text-green-800 mt-1">
                          Your admin setup is correct. You should see the "Admin Dashboard" button in the bottom-left corner.
                        </div>
                        {envCheck.backend.bookingsCount !== undefined && (
                          <div className="text-sm text-green-800 mt-2">
                            You have {envCheck.backend.bookingsCount} booking(s) in the system.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t text-sm text-gray-600">
          <p className="mb-2">
            <strong>Need help?</strong> Check the <code className="bg-gray-100 px-2 py-1 rounded">/ADMIN_SETUP_GUIDE.md</code> file 
            for detailed setup instructions.
          </p>
        </div>
      </Card>
    </div>
  );
}