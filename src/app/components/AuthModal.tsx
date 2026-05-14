import { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Phone, CheckCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { useAuthSafe } from '../contexts/AuthContext';
import { apiEndpoint, env } from '../../lib/env';
import { VerificationCodeInput } from './VerificationCodeInput';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'signin' | 'signup';
}

export function AuthModal({ isOpen, onClose, defaultMode = 'signin' }: AuthModalProps) {
  const auth = useAuthSafe();
  const signIn = auth?.signIn || (async () => ({ success: false, error: 'Auth not available' }));
  const signUp = auth?.signUp || (async () => ({ success: false, error: 'Auth not available' }));
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot-password' | 'reset-password'>(defaultMode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordResetSuccess, setShowPasswordResetSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
  });

  // Update mode when defaultMode changes or when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(defaultMode);
      setError('');
      setShowVerificationInput(false);
      setVerificationSuccess(false);
    }
  }, [isOpen, defaultMode]);

  if (!isOpen) return null;

  const handleResendVerification = async () => {
    setResendLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${apiEndpoint}/auth/resend-verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.supabase.anonKey}`,
        },
        body: JSON.stringify({ email: verificationEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Verification email sent! Please check your inbox.');
      } else {
        setError(data.error || 'Failed to resend verification email');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        const result = await signIn(formData.email, formData.password);
        if (result.success) {
          onClose();
          setFormData({ email: '', password: '', name: '', phone: '' });
        } else {
          // Check if error is about unverified email
          if (result.code === 'EMAIL_NOT_VERIFIED' || result.requiresVerification) {
            setError('Please verify your email first. Check your inbox for the verification code.');
            setShowVerificationInput(true);
            setVerificationEmail(formData.email);
          } else if (result.code === 'INVALID_PASSWORD' || result.error?.includes('Invalid login credentials')) {
            setError(
              <div>
                <p className="mb-3">❌ <strong>Incorrect password.</strong> The password you entered doesn't match our records.</p>
                <div className="space-y-2 text-sm bg-gray-50 p-3 rounded-md">
                  <p className="font-semibold text-gray-700">💡 What you can do:</p>
                  <ul className="space-y-1 ml-4 list-disc">
                    <li>Double-check your password and try again</li>
                    <li>Click <button 
                          type="button"
                          onClick={() => {
                            setMode('forgot-password');
                            setError('');
                          }}
                          className="text-[#0F4C3A] underline font-semibold hover:text-[#0d3d2e]"
                        >"Forgot Password?"</button> below to reset it</li>
                    <li>Or use the "🔧 Fix Auth Error" button at the bottom-left to check your account</li>
                  </ul>
                </div>
              </div>
            );
          } else {
            setError(result.error || 'Failed to sign in');
          }
        }
      } else {
        if (!formData.name) {
          setError('Please enter your name');
          setIsLoading(false);
          return;
        }
        const result = await signUp(formData.email, formData.password, formData.name, formData.phone);
        if (result.success) {
          // Show verification message
          setShowVerificationInput(true);
          setVerificationEmail(formData.email);
          setFormData({ email: '', password: '', name: '', phone: '' });
        } else {
          // Check if error is about email already being verified
          if (result.error?.includes('already registered') && result.error?.includes('sign in')) {
            setError(result.error || 'This email is already registered.');
            // Optionally switch to sign in mode after 2 seconds
            setTimeout(() => {
              setMode('signin');
              setError('');
            }, 2000);
          } else {
            setError(result.error || 'Failed to sign up');
          }
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError('');
    setShowVerificationInput(false);
  };

  // Show verification success message
  if (verificationSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-2xl">Check Your Email</h2>
            <button
              onClick={() => {
                setShowVerificationInput(false);
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl mb-2">Account Created!</h3>
            <p className="text-gray-600 mb-4">
              We've sent a verification email to <strong>{verificationEmail}</strong>
            </p>
            <p className="text-gray-600 mb-6">
              Please click the link in the email to verify your account and complete the registration.
            </p>

            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
              <p className="text-sm text-blue-900">
                💡 <strong>Tip:</strong> Check your spam folder if you don't see the email within a few minutes.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                {error}
              </div>
            )}

            <Button
              onClick={handleResendVerification}
              disabled={resendLoading}
              variant="outline"
              className="w-full mb-3"
            >
              {resendLoading ? 'Sending...' : 'Resend Verification Email'}
            </Button>

            <Button
              onClick={() => {
                setShowVerificationInput(false);
                onClose();
              }}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
            >
              Done
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show verification input
  if (showVerificationInput) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-2xl">Verify Your Email</h2>
            <button
              onClick={() => {
                setShowVerificationInput(false);
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl mb-2">Account Created!</h3>
            <p className="text-gray-600 mb-4">
              We've sent a verification email to <strong>{verificationEmail}</strong>
            </p>
            <p className="text-gray-600 mb-6">
              Please enter the verification code from the email to verify your account and complete the registration.
            </p>

            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
              <p className="text-sm text-blue-900">
                💡 <strong>Tip:</strong> Check your spam folder if you don't see the email within a few minutes.
              </p>
            </div>

            {codeError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                {codeError}
              </div>
            )}

            <VerificationCodeInput
              onComplete={async (code) => {
                setCodeError('');
                setIsLoading(true);
                try {
                  const response = await fetch(`${apiEndpoint}/auth/verify-code`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${env.supabase.anonKey}`,
                    },
                    body: JSON.stringify({ email: verificationEmail, code }),
                  });

                  const data = await response.json();

                  if (response.ok) {
                    // Verification successful - switch to sign in mode
                    setVerificationSuccess(true);
                    setShowVerificationInput(false);
                    setTimeout(() => {
                      setMode('signin');
                      setVerificationSuccess(false);
                      setFormData({ ...formData, email: verificationEmail, password: '' });
                    }, 2000);
                  } else {
                    setCodeError(data.error || 'Failed to verify email');
                  }
                } catch (err) {
                  setCodeError('An error occurred. Please try again.');
                } finally {
                  setIsLoading(false);
                }
              }}
              error={codeError}
            />

            <Button
              onClick={handleResendVerification}
              disabled={resendLoading}
              variant="outline"
              className="w-full mb-3"
            >
              {resendLoading ? 'Sending...' : 'Resend Verification Email'}
            </Button>

            <Button
              onClick={() => {
                setShowVerificationInput(false);
                onClose();
              }}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
            >
              Done
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show password reset success
  if (showPasswordResetSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <h2 className="text-2xl">Password Reset</h2>
            <button
              onClick={() => {
                setShowPasswordResetSuccess(false);
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl mb-2">Password Reset Successfully!</h3>
            <p className="text-gray-600 mb-6">
              Your password has been reset. You can now sign in with your new password.
            </p>

            <Button
              onClick={() => {
                setShowPasswordResetSuccess(false);
                setMode('signin');
                setResetEmail('');
                setResetCode('');
                setNewPassword('');
              }}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
            >
              Continue to Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show forgot password form
  if (mode === 'forgot-password') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h2 className="text-2xl">Forgot Password</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-gray-600 mb-6">
              Enter your email address and we'll send you a verification code to reset your password.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                {error}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                setIsLoading(true);

                try {
                  const response = await fetch(`${apiEndpoint}/auth/forgot-password`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${env.supabase.anonKey}`,
                    },
                    body: JSON.stringify({ email: resetEmail }),
                  });

                  const data = await response.json();

                  if (response.ok) {
                    setMode('reset-password');
                  } else {
                    setError(data.error || 'Failed to send reset code');
                  }
                } catch (err) {
                  setError('An error occurred. Please try again.');
                } finally {
                  setIsLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white py-3"
              >
                {isLoading ? 'Sending...' : 'Send Reset Code'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Show reset password form (with code)
  if (mode === 'reset-password') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => {
                setMode('forgot-password');
                setError('');
                setCodeError('');
              }}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h2 className="text-2xl">Reset Password</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 text-center">
            <p className="text-gray-600 mb-4">
              We've sent a verification code to <strong>{resetEmail}</strong>
            </p>
            <p className="text-gray-600 mb-6">
              Enter the code and your new password below.
            </p>

            {codeError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                {codeError}
              </div>
            )}

            <div className="mb-6">
              <VerificationCodeInput
                onComplete={(code) => setResetCode(code)}
                error={codeError}
              />
            </div>

            <div className="relative mb-4 text-left">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type={showNewPassword ? 'text' : 'password'}
                placeholder="New Password (min 6 characters) *"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                required
                minLength={6}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <Button
              onClick={async () => {
                if (!resetCode || !newPassword) {
                  setCodeError('Please enter the verification code and new password');
                  return;
                }

                if (newPassword.length < 6) {
                  setCodeError('Password must be at least 6 characters long');
                  return;
                }

                setCodeError('');
                setIsLoading(true);

                try {
                  const response = await fetch(`${apiEndpoint}/auth/reset-password`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${env.supabase.anonKey}`,
                    },
                    body: JSON.stringify({ 
                      email: resetEmail, 
                      code: resetCode, 
                      newPassword 
                    }),
                  });

                  const data = await response.json();

                  if (response.ok) {
                    setShowPasswordResetSuccess(true);
                    setMode('signin');
                  } else {
                    setCodeError(data.error || 'Failed to reset password');
                  }
                } catch (err) {
                  setCodeError('An error occurred. Please try again.');
                } finally {
                  setIsLoading(false);
                }
              }}
              disabled={isLoading}
              className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                  required
                />
              </div>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="email"
              placeholder="Email Address *"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password *"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
              required
              minLength={6}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          {mode === 'signin' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot-password');
                  setError('');
                }}
                className="text-sm text-[#0F4C3A] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0F4C3A] hover:bg-[#0d3d2e] text-white py-3"
          >
            {isLoading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </Button>

          <div className="text-center pt-4 border-t">
            <p className="text-gray-600">
              {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={switchMode}
                className="text-[#0F4C3A] hover:underline"
              >
                {mode === 'signin' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}