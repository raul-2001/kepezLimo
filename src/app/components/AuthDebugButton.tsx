import { useState } from 'react';
import { Bug } from 'lucide-react';
import { apiEndpoint, supabaseUrl, env } from '../../lib/env';

export function AuthDebugButton() {
  const [showDebug, setShowDebug] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  const runDiagnostics = async () => {
    const info: any = {
      timestamp: new Date().toISOString(),
      localStorage: {
        accessToken: localStorage.getItem('accessToken'),
        user: localStorage.getItem('user'),
      },
      tests: [],
    };

    // Parse user if available
    if (info.localStorage.user) {
      try {
        info.parsedUser = JSON.parse(info.localStorage.user);
      } catch (e) {
        info.parseError = 'Failed to parse user JSON';
      }
    }

    // Test 1: List users endpoint
    try {
      const response = await fetch(
        `${apiEndpoint}/debug/list-users`,
        {
          headers: {
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
        }
      );
      
      const data = await response.json();
      
      info.tests.push({
        name: 'List Users',
        status: response.ok ? 'pass' : 'fail',
        response: data,
      });
    } catch (err: any) {
      info.tests.push({
        name: 'List Users',
        status: 'error',
        error: err.message,
      });
    }

    // Test 2: Fetch bookings (if logged in)
    if (info.localStorage.accessToken) {
      try {
        console.log('🔍 Testing bookings endpoint with token:', info.localStorage.accessToken?.substring(0, 20) + '...');
        
        const response = await fetch(
          `${apiEndpoint}/bookings`,
          {
            headers: {
              'Authorization': `Bearer ${info.localStorage.accessToken}`,
            },
          }
        );
        
        const responseText = await response.text();
        
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          data = { parseError: 'Invalid JSON', rawResponse: responseText };
        }
        
        info.tests.push({
          name: 'Fetch Bookings',
          status: response.ok ? 'pass' : 'fail',
          statusCode: response.status,
          response: data,
          tokenPreview: info.localStorage.accessToken?.substring(0, 30) + '...',
        });
      } catch (err: any) {
        info.tests.push({
          name: 'Fetch Bookings',
          status: 'error',
          error: err.message,
        });
      }
    } else {
      info.tests.push({
        name: 'Fetch Bookings',
        status: 'skipped',
        reason: 'No access token in localStorage',
      });
    }

    // Test 3: Create default admin
    try {
      const response = await fetch(
        `${apiEndpoint}/debug/create-default-admin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.supabase.anonKey}`,
          },
        }
      );
      
      const responseText = await response.text();
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        data = { parseError: 'Invalid JSON', rawResponse: responseText.substring(0, 500) };
      }
      
      // If we got a token, save it to localStorage and reload
      if (data.accessToken && data.user) {
        console.log('💾 Saving admin session to localStorage');
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken);
        }
        if (data.expiresAt) {
          localStorage.setItem('expiresAt', data.expiresAt.toString());
        }
        
        info.tests.push({
          name: 'Create Default Admin',
          status: 'pass',
          statusCode: response.status,
          response: data,
          autoSignedIn: true,
          message: '✅ Admin account created and session saved! Refreshing page...'
        });
        
        // Show the debug info briefly before reloading
        setDebugInfo(info);
        
        // Reload after 2 seconds
        setTimeout(() => {
          window.location.reload();
        }, 2000);
        
        return;
      }
      
      info.tests.push({
        name: 'Create Default Admin',
        status: response.ok ? 'pass' : 'fail',
        statusCode: response.status,
        response: data,
      });
    } catch (err: any) {
      info.tests.push({
        name: 'Create Default Admin',
        status: 'error',
        error: err.message,
      });
    }

    setDebugInfo(info);
  };

  if (!showDebug) {
    return (
      <button
        onClick={() => {
          setShowDebug(true);
          runDiagnostics();
        }}
        className="fixed top-4 right-4 bg-gray-800 hover:bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-xs font-medium transition-all z-50 flex items-center gap-2"
        title="Show Auth Debug Info"
      >
        <Bug className="w-4 h-4" />
        Debug
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bug className="w-5 h-5" />
            <h2 className="font-semibold">Authentication Debug Information</h2>
          </div>
          <button
            onClick={() => setShowDebug(false)}
            className="hover:bg-gray-700 px-3 py-1 rounded transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {!debugInfo ? (
            <p className="text-gray-500">Running diagnostics...</p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Local Storage</h3>
                <div className="bg-gray-50 rounded p-3 text-xs font-mono">
                  <div className="mb-2">
                    <strong>Access Token:</strong>{' '}
                    {debugInfo.localStorage.accessToken
                      ? `${debugInfo.localStorage.accessToken.substring(0, 50)}...`
                      : '❌ Missing'}
                  </div>
                  <div>
                    <strong>User:</strong>{' '}
                    {debugInfo.parsedUser ? (
                      <pre className="mt-2 bg-white p-2 rounded">
                        {JSON.stringify(debugInfo.parsedUser, null, 2)}
                      </pre>
                    ) : (
                      '❌ Missing or invalid'
                    )}
                  </div>
                </div>
                
                {!debugInfo.localStorage.accessToken && (
                  <div className="mt-3 bg-blue-50 border border-blue-200 rounded p-3">
                    <p className="text-sm text-blue-900 font-medium mb-2">🔑 No Active Session</p>
                    <p className="text-sm text-blue-800 mb-2">
                      You're not signed in. The "Create Default Admin" test below will automatically:
                    </p>
                    <ul className="text-sm text-blue-800 list-disc list-inside space-y-1">
                      <li>Create an admin account (if needed)</li>
                      <li>Sign you in automatically</li>
                      <li>Save your session to localStorage</li>
                      <li>Reload the page</li>
                    </ul>
                    <p className="text-sm text-blue-800 mt-2">
                      Look for the "Create Default Admin" test result below!
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Endpoint Tests</h3>
                <div className="space-y-3">
                  {debugInfo.tests.map((test: any, index: number) => (
                    <div
                      key={index}
                      className={`rounded p-3 ${
                        test.status === 'pass'
                          ? 'bg-green-50 border border-green-200'
                          : test.status === 'fail'
                          ? 'bg-red-50 border border-red-200'
                          : test.status === 'skipped'
                          ? 'bg-gray-50 border border-gray-200'
                          : 'bg-yellow-50 border border-yellow-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{test.name}</h4>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            test.status === 'pass'
                              ? 'bg-green-200 text-green-800'
                              : test.status === 'fail'
                              ? 'bg-red-200 text-red-800'
                              : test.status === 'skipped'
                              ? 'bg-gray-200 text-gray-800'
                              : 'bg-yellow-200 text-yellow-800'
                          }`}
                        >
                          {test.status}
                        </span>
                      </div>
                      {test.statusCode && (
                        <div className="text-sm mb-2">
                          <strong>Status Code:</strong> {test.statusCode}
                        </div>
                      )}
                      {test.reason && (
                        <div className="text-sm text-gray-600 mb-2">{test.reason}</div>
                      )}
                      {test.error && (
                        <div className="text-sm text-red-700 mb-2">
                          <strong>Error:</strong> {test.error}
                        </div>
                      )}
                      {test.response && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm font-medium mb-2">
                            View Response
                          </summary>
                          <pre className="text-xs bg-white p-2 rounded overflow-auto max-h-48">
                            {JSON.stringify(test.response, null, 2)}
                          </pre>
                        </details>
                      )}
                      {test.tokenPreview && (
                        <div className="text-sm text-gray-500 mt-2">
                          <strong>Token Preview:</strong> {test.tokenPreview}
                        </div>
                      )}
                      {test.autoSignedIn && (
                        <div className="text-sm text-green-700 mt-2">
                          <strong>Auto Signed In:</strong> {test.message}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={runDiagnostics}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded font-medium"
              >
                🔄 Refresh Diagnostics
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}