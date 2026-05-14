import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { apiEndpoint } from '../../lib/env';

export function ServerHealthCheck() {
  const [isChecking, setIsChecking] = useState(false);
  const [healthData, setHealthData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = async () => {
    setIsChecking(true);
    setError(null);
    setHealthData(null);

    try {
      const response = await fetch(
        `${apiEndpoint}/health`
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setHealthData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Server Health Check</h3>
        <Button
          onClick={checkHealth}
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
              Check Server
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-2">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-red-900">Server Unreachable</div>
              <div className="text-sm text-red-800 mt-1">{error}</div>
              <div className="text-xs text-red-700 mt-2">
                This likely means:
                <ul className="list-disc ml-4 mt-1">
                  <li>The Supabase Edge Function failed to start</li>
                  <li>Required environment variables (COMPANY_EMAIL, COMPANY_NAME) are missing</li>
                  <li>There's a network connectivity issue</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {healthData && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-green-900">Server is Running!</span>
            </div>
            <div className="text-sm text-green-800">
              Last checked: {new Date(healthData.timestamp).toLocaleString()}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Environment Variables Status</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">COMPANY_EMAIL</span>
                {healthData.environment.hasCompanyEmail ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">COMPANY_NAME</span>
                {healthData.environment.hasCompanyName ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">COMPANY_PHONE</span>
                {healthData.environment.hasCompanyPhone ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-yellow-600" title="Optional - using default" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">RESEND_API_KEY</span>
                {healthData.environment.hasResendApiKey ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-yellow-600" title="Optional - emails disabled" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">ADMIN_NOTIFICATION_EMAILS</span>
                <span className="text-sm font-semibold">
                  {healthData.environment.adminEmailsCount} email(s)
                  {healthData.environment.adminEmailsCount === 0 && (
                    <XCircle className="h-4 w-4 text-red-600 inline ml-2" />
                  )}
                  {healthData.environment.adminEmailsCount > 0 && (
                    <CheckCircle className="h-4 w-4 text-green-600 inline ml-2" />
                  )}
                </span>
              </div>
            </div>
          </div>

          {healthData.environment.adminEmails && healthData.environment.adminEmails.length > 0 && (
            <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
              <h4 className="font-semibold mb-2 text-blue-900">Admin Emails Configured:</h4>
              <ul className="space-y-1">
                {healthData.environment.adminEmails.map((email: string, i: number) => (
                  <li key={i} className="text-sm text-blue-800">
                    ✓ {email}
                  </li>
                ))}
              </ul>
              <div className="mt-3 text-xs text-blue-700">
                💡 Sign in with one of these emails to get admin access
              </div>
            </div>
          )}

          {healthData.environment.adminEmailsCount === 0 && (
            <div className="border rounded-lg p-4 bg-red-50 border-red-200">
              <h4 className="font-semibold mb-2 text-red-900">⚠️ No Admin Emails Configured</h4>
              <div className="text-sm text-red-800">
                The ADMIN_NOTIFICATION_EMAILS environment variable is empty or not set.
                You need to add this in your Supabase Edge Functions secrets.
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
