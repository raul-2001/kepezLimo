import { useState } from 'react';
import { X, Search, AlertCircle, CheckCircle, User, Mail, Key, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { CreateDefaultAdminButton } from './CreateDefaultAdminButton';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';

interface AccountDiagnosticProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AccountDiagnostic({ isOpen, onClose }: AccountDiagnosticProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const diagnoseAccount = async () => {
    setChecking(true);
    setResult(null);

    const diagnosticResult: any = {
      email,
      timestamp: new Date().toISOString(),
      tests: [],
    };

    try {
      // Test 0: List all users first
      console.log('🔍 Test 0: Fetching all users in system...');
      const listUsersResponse = await fetch(
        `${apiEndpoint}/debug/list-users`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
        }
      );

      const listUsersData = await listUsersResponse.json();
      
      diagnosticResult.tests.push({
        name: 'System Users List',
        status: listUsersResponse.ok ? 'success' : 'failed',
        response: listUsersData,
      });

      // Check if the email exists in the system
      const accountExists = listUsersData.users?.some(
        (u: any) => u.email?.toLowerCase() === email.trim().toLowerCase()
      );

      diagnosticResult.accountExistsInSystem = accountExists;
      diagnosticResult.totalUsers = listUsersData.count || 0;
      diagnosticResult.allUsers = listUsersData.users || [];

      // Test 1: Try to sign in
      console.log('🔍 Test 1: Attempting to sign in...');
      const signinResponse = await fetch(
        `${apiEndpoint}/auth/signin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password || 'dummy_test_password_12345',
          }),
        }
      );

      const signinData = await signinResponse.json();

      diagnosticResult.tests.push({
        name: 'Sign In Test',
        status: signinResponse.ok ? 'success' : 'failed',
        statusCode: signinResponse.status,
        response: signinData,
      });

      // Analyze the response
      if (signinResponse.ok) {
        diagnosticResult.conclusion = {
          type: 'success',
          message: '✅ Account exists and credentials are correct!',
          details: 'You should be able to sign in with these credentials.',
          user: signinData.user,
        };
      } else if (signinData.code === 'USER_NOT_FOUND' || !accountExists) {
        diagnosticResult.conclusion = {
          type: 'error',
          message: '❌ Account does not exist',
          details: `No account found for ${email}. You need to create an account first.`,
          action: 'CREATE_ACCOUNT',
          systemInfo: `System has ${diagnosticResult.totalUsers} total user(s)`,
        };
      } else if (signinData.code === 'EMAIL_NOT_VERIFIED') {
        diagnosticResult.conclusion = {
          type: 'warning',
          message: '⚠️ Account exists but email not verified',
          details: 'Check your email for the verification code.',
          action: 'VERIFY_EMAIL',
        };
      } else if (signinData.code === 'INVALID_PASSWORD' || signinData.message?.includes('Invalid login credentials')) {
        diagnosticResult.conclusion = {
          type: 'error',
          message: '❌ Account exists but password is incorrect',
          details: password 
            ? 'The password you entered is wrong. Try "Forgot Password" to reset it.'
            : 'Enter your actual password to test sign-in, or use "Forgot Password" to reset it.',
          action: 'RESET_PASSWORD',
        };
      } else {
        diagnosticResult.conclusion = {
          type: 'error',
          message: '❌ Unknown error',
          details: signinData.error || signinData.message || 'An unexpected error occurred.',
        };
      }

      setResult(diagnosticResult);
    } catch (err: any) {
      console.error('❌ Diagnostic error:', err);
      setResult({
        email,
        error: err.message,
        conclusion: {
          type: 'error',
          message: '❌ Failed to run diagnostic',
          details: err.message || 'An unexpected error occurred.',
        },
      });
    } finally {
      setChecking(false);
    }
  };

  const getActionButton = () => {
    if (!result?.conclusion) return null;

    const { action } = result.conclusion;

    if (action === 'CREATE_ACCOUNT') {
      return (
        <Button
          onClick={() => {
            onClose();
            // Open the Quick Account Creator
            const event = new CustomEvent('openAccountCreator');
            window.dispatchEvent(event);
          }}
          className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e]"
        >
          ➕ Create New Account
        </Button>
      );
    }

    if (action === 'RESET_PASSWORD') {
      return (
        <Button
          onClick={() => {
            onClose();
            // Open the Quick Account Creator
            const event = new CustomEvent('openAccountCreator');
            window.dispatchEvent(event);
          }}
          className="w-full bg-orange-600 hover:bg-orange-700"
        >
          🔑 Reset Password
        </Button>
      );
    }

    if (action === 'VERIFY_EMAIL') {
      return (
        <Button
          onClick={() => {
            alert('Please check your email inbox (and spam folder) for the verification code.');
          }}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          📧 Check Email for Verification Code
        </Button>
      );
    }

    return null;
  };

  const getConclusionStyle = () => {
    if (!result?.conclusion) return {};

    switch (result.conclusion.type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-900',
          icon: CheckCircle,
          iconColor: 'text-green-600',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-900',
          icon: AlertCircle,
          iconColor: 'text-yellow-600',
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-900',
          icon: AlertCircle,
          iconColor: 'text-red-600',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-900',
          icon: AlertCircle,
          iconColor: 'text-gray-600',
        };
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#0F4C3A]">
            🔍 Account Diagnostic Tool
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              This tool checks if your account exists and diagnoses authentication issues.
              Enter your email and password to run a complete diagnostic.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">
                Email Address *
              </span>
              <div className="mt-1 relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@example.com"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  disabled={checking}
                />
              </div>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">
                Password (optional - leave empty for account check only)
              </span>
              <div className="mt-1 relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password to test sign-in"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  disabled={checking}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Leave blank to just check if the account exists
              </p>
            </label>

            <Button
              onClick={diagnoseAccount}
              disabled={checking || !email}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e]"
            >
              {checking ? (
                <>
                  <Search className="w-4 h-4 mr-2 animate-spin" />
                  Running Diagnostic...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Run Diagnostic
                </>
              )}
            </Button>
          </div>

          {/* Results */}
          {result && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-semibold text-gray-900">Diagnostic Results</h3>

              {/* System Info */}
              {result.totalUsers !== undefined && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="text-sm text-gray-700">
                    <strong>System Status:</strong> {result.totalUsers} total user account(s) found
                  </p>
                </div>
              )}

              {/* Conclusion */}
              {result.conclusion && (() => {
                const style = getConclusionStyle();
                const Icon = style.icon;
                
                return (
                  <div className={`${style.bg} border ${style.border} rounded-lg p-4`}>
                    <div className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 ${style.iconColor} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1">
                        <p className={`font-semibold ${style.text} mb-2`}>
                          {result.conclusion.message}
                        </p>
                        <p className={`text-sm ${style.text}`}>
                          {result.conclusion.details}
                        </p>

                        {/* Show user info if available */}
                        {result.conclusion.user && (
                          <div className="mt-3 pt-3 border-t border-green-200">
                            <p className="text-sm font-medium text-green-900 mb-2">Account Details:</p>
                            <div className="space-y-1 text-sm text-green-800">
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                <span><strong>Name:</strong> {result.conclusion.user.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                <span><strong>Email:</strong> {result.conclusion.user.email}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Key className="w-4 h-4" />
                                <span><strong>Role:</strong> {result.conclusion.user.role || 'user'}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Action Button */}
                        <div className="mt-4">
                          {getActionButton()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Technical Details (collapsible) */}
              <details className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <summary className="cursor-pointer font-medium text-gray-900 text-sm">
                  Technical Details (for debugging)
                </summary>
                <pre className="mt-3 text-xs text-gray-700 overflow-x-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}

          {/* Quick Setup: Create Default Admin */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Setup</h3>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-3">
              <p className="text-sm text-purple-900 mb-3">
                <strong>First time setting up?</strong> Create a default admin account using the first email from your ADMIN_NOTIFICATION_EMAILS environment variable.
              </p>
              <CreateDefaultAdminButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}