import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { apiEndpoint } from '../../lib/env';

export function TokenTester() {
  const [testResult, setTestResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testToken = async () => {
    setIsLoading(true);
    const accessToken = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');
    
    console.log('🧪 Testing token...');
    console.log('Access token exists:', !!accessToken);
    console.log('Access token length:', accessToken?.length || 0);
    console.log('User data:', user);
    
    if (!accessToken) {
      setTestResult({
        error: 'No access token found in localStorage',
        hint: 'Please sign in first'
      });
      setIsLoading(false);
      return;
    }
    
    try {
      // Test the token by calling the /health endpoint
      const healthUrl = `${apiEndpoint}/health`;
      console.log('🔗 Testing endpoint:', healthUrl);
      
      const response = await fetch(healthUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      const responseText = await response.text();
      console.log('📥 Health check response:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        data = { raw: responseText };
      }
      
      setTestResult({
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        data,
        accessTokenPreview: `${accessToken.substring(0, 30)}...`,
        timestamp: new Date().toISOString()
      });
      
      // Now test the actual /bookings endpoint
      console.log('🧪 Testing /bookings endpoint...');
      const bookingsUrl = `${apiEndpoint}/bookings`;
      
      const bookingsResponse = await fetch(bookingsUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      const bookingsText = await bookingsResponse.text();
      console.log('📥 Bookings response status:', bookingsResponse.status);
      console.log('📥 Bookings response body:', bookingsText);
      
      let bookingsData;
      try {
        bookingsData = JSON.parse(bookingsText);
      } catch (e) {
        bookingsData = { raw: bookingsText };
      }
      
      setTestResult(prev => ({
        ...prev,
        bookingsTest: {
          status: bookingsResponse.status,
          statusText: bookingsResponse.statusText,
          ok: bookingsResponse.ok,
          data: bookingsData
        }
      }));
      
    } catch (error) {
      console.error('❌ Token test error:', error);
      setTestResult({
        error: error instanceof Error ? error.message : 'Unknown error',
        errorType: error instanceof TypeError ? 'Network/CORS error' : 'Other error'
      });
    }
    
    setIsLoading(false);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">🧪 Token Tester</h3>
      
      <Button 
        onClick={testToken}
        disabled={isLoading}
        className="bg-blue-600 hover:bg-blue-700 text-white mb-4"
      >
        {isLoading ? 'Testing...' : 'Test Access Token'}
      </Button>
      
      {testResult && (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Test Results:</h4>
            <pre className="text-xs overflow-auto bg-white p-3 rounded border">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </div>
          
          {testResult.bookingsTest && (
            <div className={`p-4 rounded-lg border ${testResult.bookingsTest.ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <h4 className="font-semibold mb-2">
                {testResult.bookingsTest.ok ? '✅ Success!' : '❌ Failed'}
              </h4>
              <p className="text-sm">
                Status: {testResult.bookingsTest.status} {testResult.bookingsTest.statusText}
              </p>
              {testResult.bookingsTest.data?.error && (
                <div className="mt-2">
                  <p className="text-sm font-semibold">Error:</p>
                  <p className="text-sm text-red-800">{testResult.bookingsTest.data.error}</p>
                  {testResult.bookingsTest.data.details && (
                    <p className="text-xs text-red-700 mt-1">{testResult.bookingsTest.data.details}</p>
                  )}
                </div>
              )}
            </div>
          )}
          
          {testResult.error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
              <p className="font-semibold text-red-900">Error Details:</p>
              <p className="text-sm text-red-800">{testResult.error}</p>
              {testResult.hint && (
                <p className="text-sm text-red-700 mt-2">💡 {testResult.hint}</p>
              )}
            </div>
          )}
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-600 bg-gray-50 p-3 rounded">
        <p className="font-semibold mb-1">ℹ️ What this tests:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Checks if you have an access token</li>
          <li>Tests the token against the /health endpoint</li>
          <li>Tests the token against the /bookings endpoint</li>
          <li>Shows the exact server response</li>
        </ul>
      </div>
    </Card>
  );
}
