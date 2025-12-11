// app/dashboard/user/two-factor/debug/page.js - CREATE THIS FILE
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function TwoFactorDebugPage() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [debugInfo, setDebugInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [apiResponse, setApiResponse] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDebugInfo();
    }
  }, [isAuthenticated]);

  const fetchDebugInfo = async () => {
    setLoading(true);
    try {
      console.log('Fetching 2FA debug info...');
      const res = await fetch('/api/user/two-factor');
      const data = await res.json();
      
      setApiResponse(data);
      
      setDebugInfo({
        success: data.success,
        is2FAEnabled: data.is2FAEnabled,
        hasQRCode: !!data.qrCodeUrl,
        hasSecret: !!data.secret,
        qrCodeLength: data.qrCodeUrl?.length || 0,
        error: data.error,
        timestamp: new Date().toISOString()
      });
      
      console.log('2FA API Response:', data);
      
      if (!data.success) {
        toast.error(`Failed to load 2FA data: ${data.error}`);
      } else {
        toast.success('2FA data loaded successfully');
      }
    } catch (error) {
      console.error('Debug fetch error:', error);
      setDebugInfo({
        error: error.message,
        timestamp: new Date().toISOString()
      });
      toast.error('Failed to load debug info');
    } finally {
      setLoading(false);
    }
  };

  const testQRCodeGeneration = async () => {
    try {
      console.log('Testing QR code generation...');
      
      // First check if we can generate a secret
      const secretRes = await fetch('/api/user/two-factor');
      const secretData = await secretRes.json();
      
      console.log('Secret test:', secretData);
      
      if (secretData.success && secretData.secret) {
        toast.success(`Secret generated: ${secretData.secret.substring(0, 10)}...`);
      } else {
        toast.error('Failed to generate secret');
      }
    } catch (error) {
      console.error('QR Code test error:', error);
      toast.error('QR Code test failed: ' + error.message);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading debug info...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">2FA Debug Page</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">User Info</h2>
              <pre className="text-sm bg-gray-50 p-3 rounded overflow-auto max-h-60">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">2FA API Response</h2>
              <pre className="text-sm bg-gray-50 p-3 rounded overflow-auto max-h-60">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          </div>

          {/* Show QR Code if available */}
          {apiResponse?.qrCodeUrl && (
            <div className="border border-gray-200 rounded-lg p-4 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">QR Code Preview</h2>
              <div className="flex flex-col items-center">
                <img 
                  src={apiResponse.qrCodeUrl} 
                  alt="QR Code Debug" 
                  className="w-48 h-48 mb-4 border"
                  onError={(e) => {
                    console.error('QR Code image failed to load');
                    e.target.style.display = 'none';
                  }}
                />
                <p className="text-sm text-gray-600">
                  QR Code URL length: {apiResponse.qrCodeUrl.length} characters
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={fetchDebugInfo}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh Debug Info
            </button>
            
            <button
              onClick={testQRCodeGeneration}
              className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Test QR Code Generation
            </button>
            
            <button
              onClick={() => router.push('/dashboard/user/two-factor')}
              className="ml-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Back to 2FA Page
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Troubleshooting Steps:</h3>
            <ol className="list-decimal pl-5 space-y-2 text-gray-600">
              <li>Check browser console (F12) for JavaScript errors</li>
              <li>Verify that speakeasy, qrcode, and notp are installed</li>
              <li>Check if the Modal component renders properly</li>
              <li>Test the 2FA API endpoint directly: <code>/api/user/two-factor</code></li>
              <li>Look for any CORS or network errors</li>
              <li>Check if the user has proper authentication cookies</li>
            </ol>
            
            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Quick Tests:</h3>
            <div className="space-y-2">
              <button
                onClick={() => {
                  // Test if Modal component works
                  const modalTest = document.createElement('div');
                  modalTest.innerHTML = '<div class="fixed inset-0 bg-black bg-opacity-50"></div>';
                  document.body.appendChild(modalTest);
                  setTimeout(() => document.body.removeChild(modalTest), 1000);
                  console.log('Modal overlay test executed');
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm"
              >
                Test Modal Overlay
              </button>
              
              <button
                onClick={() => {
                  // Test Button component
                  console.log('Button component should be imported from @/components/ui/Button');
                }}
                className="ml-4 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 text-sm"
              >
                Test Button Import
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}