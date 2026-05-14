import { useState } from 'react';
import { UserPlus, AlertCircle, CheckCircle, Copy, Check } from 'lucide-react';
import { Button } from './ui/button';
import { apiEndpoint, env } from '../../lib/env';

export function CreateDefaultAdminButton() {
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const createDefaultAdmin = async () => {
    setCreating(true);
    setResult(null);

    try {
      console.log('📤 Calling create-default-admin endpoint...');
      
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

      console.log('📥 Response status:', response.status, response.statusText);
      
      // Get response text first to handle potential JSON parse errors
      const responseText = await response.text();
      console.log('📥 Response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('❌ JSON parse error:', parseError);
        console.error('❌ Response text was:', responseText);
        setResult({
          error: `Server returned invalid JSON. Response: ${responseText.substring(0, 200)}`,
        });
        return;
      }
      
      console.log('📥 Parsed data:', data);
      setResult(data);
    } catch (err: any) {
      console.error('❌ Error creating default admin:', err);
      setResult({
        error: err.message || 'Failed to create default admin account',
      });
    } finally {
      setCreating(false);
    }
  };

  const copyCredentials = () => {
    if (result?.email && result?.password) {
      const text = `Email: ${result.email}\nPassword: ${result.password}`;
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      <Button
        onClick={createDefaultAdmin}
        disabled={creating}
        className="w-full bg-blue-600 hover:bg-blue-700"
      >
        {creating ? (
          <>
            <UserPlus className="w-4 h-4 mr-2 animate-pulse" />
            Creating Admin Account...
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4 mr-2" />
            Create Default Admin Account
          </>
        )}
      </Button>

      {result && (
        <div className="space-y-3">
          {result.success ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-green-900 mb-2">
                    {result.message}
                  </p>
                  
                  {result.password ? (
                    <>
                      <div className="bg-white border border-green-200 rounded p-3 mb-3 space-y-2">
                        <div>
                          <p className="text-xs font-medium text-green-900">Email:</p>
                          <p className="text-sm text-green-800 font-mono">{result.email}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-green-900">Password:</p>
                          <p className="text-sm text-green-800 font-mono">{result.password}</p>
                        </div>
                      </div>

                      <button
                        onClick={copyCredentials}
                        className="flex items-center gap-2 text-sm text-green-700 hover:text-green-900 mb-3"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy Credentials
                          </>
                        )}
                      </button>

                      <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-3">
                        <p className="text-xs font-semibold text-yellow-900 mb-1">
                          ⚠️ {result.important}
                        </p>
                      </div>

                      {result.nextSteps && (
                        <div className="text-sm text-green-800">
                          <p className="font-medium mb-1">Next Steps:</p>
                          <ol className="list-decimal list-inside space-y-1">
                            {result.nextSteps.map((step: string, index: number) => (
                              <li key={index}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-sm text-green-800">
                      <p>{result.action}</p>
                      <p className="mt-2">
                        <strong>Email:</strong> {result.email}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-900 mb-1">
                    {result.error || 'Failed to create admin account'}
                  </p>
                  {result.help && (
                    <p className="text-sm text-red-800 mt-2">{result.help}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
