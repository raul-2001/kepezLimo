import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { apiEndpoint, env } from '../../lib/env';
import { Mail, AlertTriangle, CheckCircle } from 'lucide-react';

export function EmailConfigChecker() {
  const [config, setConfig] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkConfig = async () => {
    setIsLoading(true);
    setError(null);
    setConfig(null);

    try {
      const response = await fetch(
        `${apiEndpoint}/health`
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setConfig(data.environment);
      
      console.log('📧 Email Configuration:', data.environment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }

    setIsLoading(false);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Mail className="h-5 w-5 text-[#0F4C3A]" />
        <h3 className="text-lg font-semibold">Email Configuration Checker</h3>
      </div>
      
      <Button 
        onClick={checkConfig}
        disabled={isLoading}
        className="bg-[#0F4C3A] hover:bg-[#0a3a2a] text-white mb-4"
      >
        {isLoading ? 'Checking...' : 'Check Email Config'}
      </Button>
      
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
          <p className="text-red-800">❌ Error: {error}</p>
        </div>
      )}
      
      {config && (
        <div className="space-y-4">
          {/* Warning if Gmail */}
          {config.isGmail && (
            <div className="bg-red-50 border-2 border-red-300 p-4 rounded-lg flex gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-red-900 mb-2">🚨 PROBLEM FOUND!</h4>
                <p className="text-red-800 mb-3">
                  Your <code className="bg-red-100 px-2 py-1 rounded">COMPANY_EMAIL</code> is set to: <strong>{config.companyEmail}</strong>
                </p>
                <p className="text-red-800 mb-3">
                  Gmail addresses cannot be used with Resend. You must change it to use your verified domain.
                </p>
                <div className="bg-white p-3 rounded border border-red-200 mt-3">
                  <p className="font-semibold text-red-900 mb-2">✅ How to Fix:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-red-800">
                    <li>Go to <a href="https://supabase.com/dashboard" target="_blank" className="underline">Supabase Dashboard</a></li>
                    <li>Select your project</li>
                    <li>Navigate to: <strong>Edge Functions → Secrets</strong></li>
                    <li>Find <code className="bg-red-100 px-1 rounded">COMPANY_EMAIL</code></li>
                    <li>Change it to: <code className="bg-green-100 px-2 py-1 rounded">noreply@kepez-limo.com</code></li>
                    <li>Click Save</li>
                    <li>Wait 10 seconds, then click "Check Email Config" again</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
          
          {/* Success if not Gmail */}
          {!config.isGmail && (
            <div className="bg-green-50 border-2 border-green-300 p-4 rounded-lg flex gap-3">
              <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-green-900 mb-2">✅ Email Configuration Looks Good!</h4>
                <p className="text-green-800">
                  Company email: <strong>{config.companyEmail}</strong>
                </p>
                <p className="text-green-700 text-sm mt-1">
                  Domain: {config.emailDomain}
                </p>
              </div>
            </div>
          )}
          
          {/* Full Config Details */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-3 text-gray-900">Configuration Details:</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Company Name:</span>
                <span className="font-medium">{config.companyName || 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Company Email:</span>
                <span className={`font-medium ${config.isGmail ? 'text-red-600' : 'text-green-600'}`}>
                  {config.companyEmail || 'Not set'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email Domain:</span>
                <span className={`font-medium ${config.isGmail ? 'text-red-600' : 'text-green-600'}`}>
                  {config.emailDomain}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Resend API Key:</span>
                <span className={`font-medium ${config.hasResendApiKey ? 'text-green-600' : 'text-red-600'}`}>
                  {config.hasResendApiKey ? '✓ Configured' : '✗ Missing'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Admin Emails:</span>
                <span className="font-medium">{config.adminEmailsCount} configured</span>
              </div>
              {config.adminEmails && config.adminEmails.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-300">
                  <p className="text-gray-600 text-xs mb-1">Admin list:</p>
                  <ul className="text-xs text-gray-700 space-y-1">
                    {config.adminEmails.map((email: string) => (
                      <li key={email}>• {email}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
