// app/dashboard/user/two-factor/page.js - SIMPLIFIED 2FA SETUP
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';

export default function TwoFactorPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  useEffect(() => {
    fetch2FAStatus();
  }, []);

  const fetch2FAStatus = async () => {
    try {
      const res = await fetch('/api/user/two-factor');
      const data = await res.json();
      
      if (data.success) {
        setIs2FAEnabled(data.is2FAEnabled || false);
        if (!data.is2FAEnabled && data.qrCode) {
          setQrCode(data.qrCode);
          setSecret(data.secret);
        }
      }
    } catch (error) {
      console.error('Failed to fetch 2FA status:', error);
    }
  };

  const enable2FA = async () => {
    if (!token.trim() || token.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/two-factor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, secret })
      });

      const data = await res.json();

      if (data.success) {
        toast.success('2FA enabled successfully!');
        setIs2FAEnabled(true);
        setToken('');
        setQrCode('');
        setSecret('');
      } else {
        toast.error(data.error || 'Failed to enable 2FA');
      }
    } catch (error) {
      toast.error('Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const disable2FA = async () => {
    if (!confirm('Are you sure you want to disable 2FA?')) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/two-factor', {
        method: 'DELETE'
      });

      const data = await res.json();

      if (data.success) {
        toast.success('2FA disabled successfully!');
        setIs2FAEnabled(false);
      } else {
        toast.error(data.error || 'Failed to disable 2FA');
      }
    } catch (error) {
      toast.error('Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Two-Factor Authentication</h1>
      
      <Card className="mb-6">
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-2">2FA Status</h2>
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
              is2FAEnabled 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {is2FAEnabled ? 'Enabled' : 'Not Enabled'}
            </div>
          </div>

          <p className="text-gray-600 mb-6">
            Two-factor authentication adds an extra layer of security to your account. 
            You only need to set it up once, and then you can login normally.
          </p>

          {!is2FAEnabled && qrCode && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="font-medium mb-3">Setup Instructions:</h3>
                <ol className="text-left list-decimal pl-5 mb-4 space-y-2 text-sm">
                  <li>Scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.)</li>
                  <li>Enter the 6-digit code from the app to verify</li>
                  <li>That's it! You only do this once.</li>
                </ol>
                
                <div className="flex justify-center mb-4">
                  <img 
                    src={qrCode} 
                    alt="QR Code" 
                    className="w-48 h-48 border rounded-lg"
                  />
                </div>
                
                <p className="text-sm text-gray-500 mb-2">
                  Manual entry code: <code className="bg-gray-100 px-2 py-1 rounded">{secret}</code>
                </p>
              </div>

              <div>
                <Input
                  label="Enter 6-digit code from your app"
                  type="text"
                  placeholder="000000"
                  value={token}
                  onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-xl font-mono"
                />
              </div>

              <Button
                onClick={enable2FA}
                loading={loading}
                disabled={token.length !== 6}
                className="w-full"
              >
                Enable 2FA
              </Button>
            </div>
          )}

          {is2FAEnabled && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-medium text-green-800 mb-2">✓ 2FA is Enabled</h3>
                <p className="text-green-700 text-sm">
                  Your account is protected with two-factor authentication. 
                  You can now login normally without entering 2FA codes.
                </p>
              </div>

              <Button
                onClick={disable2FA}
                loading={loading}
                variant="outline"
                className="w-full"
              >
                Disable 2FA
              </Button>
            </div>
          )}
        </div>
      </Card>

      <div className="text-sm text-gray-600">
        <p className="mb-2">📝 <strong>Note:</strong> This 2FA setup is one-time only.</p>
        <p>• After enabling, you login normally with just email and password</p>
        <p>• No 2FA codes required on every login</p>
        <p>• Your account remains secure with the initial 2FA verification</p>
      </div>
    </div>
  );
}