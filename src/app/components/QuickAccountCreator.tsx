import { useState } from 'react';
import { X, AlertCircle, CheckCircle, Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { apiEndpoint, env } from '../../lib/env';

interface QuickAccountCreatorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickAccountCreator({ isOpen, onClose }: QuickAccountCreatorProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [checkingAccount, setCheckingAccount] = useState(false);
  const [accountExists, setAccountExists] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const checkIfAccountExists = async () => {
    if (!email) {
      setError('Please enter an email first');
      return;
    }

    setCheckingAccount(true);
    setError('');
    setAccountExists(null);

    try {
      // Try to sign in with a dummy password to see if account exists
      const response = await fetch(
        `${apiEndpoint}/auth/signin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: 'dummy_password_to_check_existence_12345',
          }),
        }
      );

      const data = await response.json();

      // If we get "Invalid login credentials", the account EXISTS but password is wrong
      // If we get "Email not verified", the account EXISTS
      // Any other error likely means account doesn't exist
      
      if (data.code === 'INVALID_PASSWORD' || data.code === 'EMAIL_NOT_VERIFIED') {
        setAccountExists(true);
        setError(`✅ Account with ${email} already exists! Just use the correct password to sign in.`);
      } else {
        setAccountExists(false);
        setError(`❌ No account found for ${email}. You can create one below.`);
      }
    } catch (err) {
      console.error('Error checking account:', err);
      setError('Unable to check if account exists. Try creating one anyway.');
    } finally {
      setCheckingAccount(false);
    }
  };

  const createAccount = async () => {
    if (!email || !password || !name) {
      setError('Please fill in all required fields (email, password, name)');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      console.log('🚀 Creating admin account...', { email, name });

      const response = await fetch(
        `${apiEndpoint}/auth/quick-admin-setup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
            name,
            phone: phone || '',
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Account creation failed:', data);
        throw new Error(data.error || 'Failed to create account');
      }

      console.log('✅ Account created successfully:', data);
      setSuccess(true);
      
      // Save the session to localStorage immediately if we got a token
      if (data.accessToken && data.user) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken);
        }
        if (data.expiresAt) {
          localStorage.setItem('expiresAt', data.expiresAt.toString());
        }
        
        console.log('💾 Session saved to localStorage after account creation');
      }
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        // Reload to update auth state
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      console.error('❌ Error creating account:', err);
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!email) {
      setError('Please enter your email first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${apiEndpoint}/auth/forgot-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({ email: email.trim().toLowerCase() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Check if it's a rate limit error
        if (data.error?.includes('wait') && data.error?.includes('seconds')) {
          const match = data.error.match(/(\d+)\s+seconds?/);
          const seconds = match ? match[1] : '60';
          throw new Error(`⏱️ Please wait ${seconds} seconds before requesting a new code. Check your email for the previous code.`);
        }
        throw new Error(data.error || 'Failed to send reset email');
      }

      setError(''); // Clear error
      alert('✅ Password reset code sent! Check your email inbox (and spam folder).');
    } catch (err: any) {
      console.error('❌ Error sending reset email:', err);
      setError(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const trySignIn = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${apiEndpoint}/auth/signin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to sign in');
      }

      console.log('✅ Signed in successfully:', data);
      setSuccess(true);
      
      // Save the session to localStorage immediately
      if (data.accessToken && data.user) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken);
        }
        if (data.expiresAt) {
          localStorage.setItem('expiresAt', data.expiresAt.toString());
        }
        
        console.log('💾 Session saved to localStorage');
      }
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        // Reload to update auth state
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      console.error('❌ Error signing in:', err);
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#0F4C3A]">
            🔧 Quick Account Fix
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {success ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-900">Account Created Successfully!</p>
                <p className="text-sm text-green-800 mt-1">
                  You're being signed in automatically...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">
                  Got "Invalid login credentials" error?
                </h3>
                <p className="text-sm text-blue-800">
                  This tool helps you either create a new account or reset your password.
                </p>
              </div>

              {/* Step 1: Check if account exists */}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700">
                    Email Address *
                  </span>
                  <div className="mt-1 relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setAccountExists(null);
                        setError('');
                      }}
                      placeholder="your-email@example.com"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                      disabled={loading || checkingAccount}
                    />
                  </div>
                </label>

                <Button
                  onClick={checkIfAccountExists}
                  disabled={checkingAccount || !email}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {checkingAccount ? 'Checking...' : '🔍 Check if Account Exists'}
                </Button>
              </div>

              {/* Error/Status Messages */}
              {error && (
                <div className={`border rounded-lg p-4 flex items-start gap-3 ${
                  accountExists === true 
                    ? 'bg-green-50 border-green-200' 
                    : accountExists === false 
                    ? 'bg-yellow-50 border-yellow-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    accountExists === true 
                      ? 'text-green-600' 
                      : accountExists === false 
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`} />
                  <p className={`text-sm ${
                    accountExists === true 
                      ? 'text-green-800' 
                      : accountExists === false 
                      ? 'text-yellow-800'
                      : 'text-red-800'
                  }`}>
                    {error}
                  </p>
                </div>
              )}

              {/* Option 1: Account exists - Reset Password */}
              {accountExists === true && (
                <div className="border-t pt-4 space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Account exists! Choose an option:
                  </h3>
                  
                  {/* Option A: Try to Sign In */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-gray-900">Option A: Try Signing In</h4>
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700">
                        Enter Your Password
                      </span>
                      <div className="mt-1 relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                          disabled={loading}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && password) {
                              trySignIn();
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>
                    <Button
                      onClick={trySignIn}
                      disabled={loading || !password}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {loading ? 'Signing In...' : '✅ Sign In Now'}
                    </Button>
                  </div>

                  {/* Option B: Reset Password */}
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 space-y-2">
                    <h4 className="font-medium text-gray-900">Option B: Forgot Password?</h4>
                    <Button
                      onClick={resetPassword}
                      disabled={loading}
                      className="w-full bg-orange-600 hover:bg-orange-700"
                    >
                      {loading ? 'Sending...' : '📧 Send Password Reset Code'}
                    </Button>
                    <p className="text-xs text-gray-600">
                      A reset code will be sent to your email
                    </p>
                  </div>
                </div>
              )}

              {/* Option 2: No account - Create One */}
              {accountExists === false && (
                <div className="border-t pt-4 space-y-3">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Create New Account
                  </h3>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Full Name *
                    </span>
                    <div className="mt-1 relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                        disabled={loading}
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Password * <span className="text-xs text-gray-500">(min 6 characters)</span>
                    </span>
                    <div className="mt-1 relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">
                      Phone (optional)
                    </span>
                    <div className="mt-1 relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(555) 123-4567"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                        disabled={loading}
                      />
                    </div>
                  </label>

                  <Button
                    onClick={createAccount}
                    disabled={loading}
                    className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e]"
                  >
                    {loading ? 'Creating Account...' : '✅ Create Account & Sign In'}
                  </Button>

                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-xs text-yellow-800">
                    <strong>Note:</strong> Make sure your email is in the{' '}
                    <code className="bg-yellow-100 px-1 rounded">ADMIN_NOTIFICATION_EMAILS</code>{' '}
                    environment variable to get admin access.
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}