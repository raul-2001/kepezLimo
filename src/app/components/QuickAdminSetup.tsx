import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Shield, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';

export function QuickAdminSetup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (!email || !password || !confirmPassword || !name) {
      setError('All fields are required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsCreating(true);

    try {
      console.log('🚀 Creating admin account...', { email, name });

      const response = await fetch(
        `${apiEndpoint}/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email,
            password,
            name,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Failed to create admin:', data);
        setError(data.error || data.details || 'Failed to create admin account');
        setIsCreating(false);
        return;
      }

      console.log('✅ Admin account created successfully!', data);
      setSuccess(true);
      
      // Auto sign-in after 2 seconds
      setTimeout(() => {
        signInWithNewAccount();
      }, 2000);

    } catch (err) {
      console.error('❌ Error creating admin:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsCreating(false);
    }
  };

  const signInWithNewAccount = async () => {
    try {
      console.log('🔐 Signing in with new account...');

      const response = await fetch(
        `${apiEndpoint}/signin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success && data.accessToken) {
        // Store auth data (including refresh token and expiration)
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken);
        }
        if (data.expiresAt) {
          localStorage.setItem('expiresAt', data.expiresAt.toString());
        }
        
        console.log('✅ Successfully signed in!');
        
        // Reload to show admin dashboard
        window.location.reload();
      } else {
        console.error('❌ Sign in failed:', data);
        setError('Account created but auto sign-in failed. Please sign in manually.');
      }
    } catch (err) {
      console.error('❌ Error signing in:', err);
      setError('Account created but auto sign-in failed. Please sign in manually.');
    }
  };

  if (success) {
    return (
      <Card className="p-6 border-green-300 bg-green-50">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-900 mb-2">
            Admin Account Created Successfully!
          </h3>
          <p className="text-green-800 mb-4">
            Signing you in automatically...
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-green-700">
            <div className="animate-spin h-4 w-4 border-2 border-green-600 border-t-transparent rounded-full"></div>
            Please wait...
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-[#0F4C3A]">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-6 w-6 text-[#0F4C3A]" />
        <h3 className="text-xl font-semibold">Quick Admin Setup</h3>
      </div>

      <p className="text-gray-600 mb-6">
        Create a new admin account or reset your existing one. This will give you immediate access to the Admin Dashboard.
      </p>

      <form onSubmit={handleCreateAdmin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Admin Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
            placeholder="admin@example.com"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            This email must be in your ADMIN_NOTIFICATION_EMAILS environment variable
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
            placeholder="Your Name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              placeholder="Choose a password (min 6 characters)"
              required
              minLength={6}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              placeholder="Re-enter your password"
              required
              minLength={6}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 rounded-lg p-4 flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={isCreating}
          className="w-full bg-[#0F4C3A] hover:bg-[#0a3a2a] text-white"
        >
          {isCreating ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              Creating Admin Account...
            </>
          ) : (
            'Create Admin Account'
          )}
        </Button>
      </form>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900 font-medium mb-2">
          💡 What happens when you click "Create Admin Account"?
        </p>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Creates a new account with the email you enter</li>
          <li>Automatically verifies the email (no verification code needed)</li>
          <li>Grants admin access if email is in ADMIN_NOTIFICATION_EMAILS</li>
          <li>Signs you in automatically</li>
          <li>Redirects you to the Admin Dashboard</li>
        </ol>
      </div>

      <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-xs text-yellow-900">
          <strong>Note:</strong> If an account with this email already exists, you'll get an error. 
          In that case, use the "Forgot Password" feature from the Sign In form instead.
        </p>
      </div>
    </Card>
  );
}