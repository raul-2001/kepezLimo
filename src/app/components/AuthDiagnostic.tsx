import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Shield, RefreshCw } from 'lucide-react';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';

export function AuthDiagnostic() {
  const [diagnosticResult, setDiagnosticResult] = useState<any>(null);
  const [isChecking, setIsChecking] = useState(false);

  const runDiagnostic = async () => {
    setIsChecking(true);
    setDiagnosticResult(null);

    const result: any = {
      localStorage: {
        hasAccessToken: false,
        accessTokenLength: 0,
        hasUser: false,
        userEmail: null,
        userRole: null,
      },
      tokenValidation: {
        isValid: false,
        error: null,
        userId: null,
        email: null,
      },
      adminCheck: {
        isAdmin: false,
        error: null,
      },
    };

    // Check localStorage
    const accessToken = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    
    result.localStorage.hasAccessToken = !!accessToken;
    result.localStorage.accessTokenLength = accessToken?.length || 0;
    result.localStorage.hasUser = !!userStr;

    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        result.localStorage.userEmail = user.email;
        result.localStorage.userRole = user.role;
      } catch (e) {
        result.localStorage.parseError = 'Failed to parse user JSON';
      }
    }

    // Validate token with Supabase
    if (accessToken) {
      try {
        const response = await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'apikey': env.supabase.anonKey,
            },
          }
        );

        if (response.ok) {
          const userData = await response.json();
          result.tokenValidation.isValid = true;
          result.tokenValidation.userId = userData.id;
          result.tokenValidation.email = userData.email;
        } else {
          result.tokenValidation.error = `HTTP ${response.status}: ${response.statusText}`;
        }
      } catch (error) {
        result.tokenValidation.error = error instanceof Error ? error.message : 'Unknown error';
      }
    } else {
      result.tokenValidation.error = 'No access token found';
    }

    // Check admin access
    if (accessToken) {
      try {
        const response = await fetch(
          `${apiEndpoint}/bookings`,
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await response.json();

        if (response.ok) {
          result.adminCheck.isAdmin = true;
          result.adminCheck.bookingsCount = data.bookings?.length || 0;
        } else {
          result.adminCheck.isAdmin = false;
          result.adminCheck.error = data.error || data.details || `HTTP ${response.status}`;
          result.adminCheck.statusCode = response.status;
        }
      } catch (error) {
        result.adminCheck.error = error instanceof Error ? error.message : 'Unknown error';
      }
    } else {
      result.adminCheck.error = 'No access token found';
    }

    setDiagnosticResult(result);
    setIsChecking(false);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-5 w-5 text-[#0F4C3A]" />
        <h3 className="text-lg font-semibold">Authentication Diagnostic</h3>
      </div>

      <Button
        onClick={runDiagnostic}
        disabled={isChecking}
        className="bg-[#0F4C3A] hover:bg-[#0a3a2a] text-white mb-4"
      >
        {isChecking ? (
          <>
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            Running Diagnostic...
          </>
        ) : (
          'Run Authentication Diagnostic'
        )}
      </Button>

      {diagnosticResult && (
        <div className="space-y-4">
          {/* LocalStorage Check */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-3 text-gray-900">📦 LocalStorage Check</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Access Token:</span>
                <span className={diagnosticResult.localStorage.hasAccessToken ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                  {diagnosticResult.localStorage.hasAccessToken ? `✓ Present (${diagnosticResult.localStorage.accessTokenLength} chars)` : '✗ Missing'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">User Data:</span>
                <span className={diagnosticResult.localStorage.hasUser ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                  {diagnosticResult.localStorage.hasUser ? '✓ Present' : '✗ Missing'}
                </span>
              </div>
              {diagnosticResult.localStorage.userEmail && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{diagnosticResult.localStorage.userEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Role:</span>
                    <span className={`font-medium ${diagnosticResult.localStorage.userRole === 'admin' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {diagnosticResult.localStorage.userRole || 'user'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Token Validation */}
          <div className={`p-4 rounded-lg border-2 ${diagnosticResult.tokenValidation.isValid ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
            <h4 className="font-semibold mb-3 text-gray-900">🔑 Token Validation</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Token Status:</span>
                <span className={`font-medium ${diagnosticResult.tokenValidation.isValid ? 'text-green-600' : 'text-red-600'}`}>
                  {diagnosticResult.tokenValidation.isValid ? '✓ Valid' : '✗ Invalid'}
                </span>
              </div>
              {diagnosticResult.tokenValidation.isValid ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">User ID:</span>
                    <span className="font-medium text-xs">{diagnosticResult.tokenValidation.userId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{diagnosticResult.tokenValidation.email}</span>
                  </div>
                </>
              ) : (
                <div className="bg-white p-3 rounded border border-red-200">
                  <p className="text-red-800 text-xs">
                    <strong>Error:</strong> {diagnosticResult.tokenValidation.error}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Admin Access Check */}
          <div className={`p-4 rounded-lg border-2 ${diagnosticResult.adminCheck.isAdmin ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
            <h4 className="font-semibold mb-3 text-gray-900">👑 Admin Access Check</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Admin Access:</span>
                <span className={`font-medium ${diagnosticResult.adminCheck.isAdmin ? 'text-green-600' : 'text-red-600'}`}>
                  {diagnosticResult.adminCheck.isAdmin ? '✓ Granted' : '✗ Denied'}
                </span>
              </div>
              {diagnosticResult.adminCheck.isAdmin ? (
                <div className="flex justify-between">
                  <span className="text-gray-600">Bookings Found:</span>
                  <span className="font-medium text-green-600">{diagnosticResult.adminCheck.bookingsCount}</span>
                </div>
              ) : (
                <div className="bg-white p-3 rounded border border-red-200 mt-2">
                  <p className="text-red-800 text-xs mb-2">
                    <strong>Error:</strong> {diagnosticResult.adminCheck.error}
                  </p>
                  {diagnosticResult.adminCheck.statusCode && (
                    <p className="text-red-700 text-xs">
                      <strong>Status Code:</strong> {diagnosticResult.adminCheck.statusCode}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Recommendations */}
          {!diagnosticResult.tokenValidation.isValid && (
            <div className="bg-yellow-50 border-2 border-yellow-300 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-900 mb-2">💡 Recommendation</h4>
              <p className="text-yellow-800 text-sm mb-3">
                Your token is invalid or expired. Please sign out and sign in again.
              </p>
              <Button
                onClick={() => {
                  localStorage.removeItem('accessToken');
                  localStorage.removeItem('user');
                  window.location.reload();
                }}
                className="bg-yellow-600 hover:bg-yellow-700 text-white text-sm"
              >
                Clear Auth & Reload
              </Button>
            </div>
          )}

          {diagnosticResult.tokenValidation.isValid && !diagnosticResult.adminCheck.isAdmin && (
            <div className="bg-blue-50 border-2 border-blue-300 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">💡 Solution</h4>
              <p className="text-blue-800 text-sm mb-2">
                Your token is valid, but you don't have admin access. This means:
              </p>
              <ul className="list-disc list-inside text-blue-800 text-sm space-y-1">
                <li>Your email <strong>{diagnosticResult.tokenValidation.email}</strong> is not in the <code className="bg-blue-100 px-1 rounded">ADMIN_NOTIFICATION_EMAILS</code> list</li>
                <li>You need to add your email to the admin list in Supabase secrets</li>
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
