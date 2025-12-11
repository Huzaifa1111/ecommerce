// components/TwoFactorModal.js - UPDATED WITH "REMEMBER ME" CHECKBOX
'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function TwoFactorModal({ isOpen, onClose }) {
  const [token, setToken] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('otp'); // 'otp' or 'backup'
  const [rememberDevice, setRememberDevice] = useState(true); // Default to true
  const router = useRouter();

  const handleVerify = async () => {
    if (mode === 'otp' && (!token.trim() || token.length !== 6)) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    if (mode === 'backup' && !backupCode.trim()) {
      toast.error('Please enter a backup code');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: mode === 'otp' ? token : undefined,
          backupCode: mode === 'backup' ? backupCode : undefined,
          rememberDevice: rememberDevice
        })
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Login successful!');
        if (rememberDevice) {
          toast.success('Device remembered for 30 days');
        }
        router.refresh();
        onClose();
      } else {
        toast.error(data.error || 'Verification failed');
      }
    } catch (error) {
      toast.error('Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Two-Factor Authentication"
      size="sm"
    >
      <div className="space-y-6">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">
            Please enter your authentication code
          </p>
          <p className="text-xs text-gray-500">
            Enter the 6-digit code from your authenticator app
          </p>
        </div>

        {mode === 'otp' && (
          <div className="space-y-4">
            <Input
              label="6-digit code"
              type="text"
              placeholder="000000"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              pattern="\d{6}"
              required
              className="text-center text-2xl font-mono tracking-widest"
            />
            
            <div className="text-center">
              <button
                onClick={() => setMode('backup')}
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                Use a backup code instead
              </button>
            </div>
          </div>
        )}

        {mode === 'backup' && (
          <div className="space-y-4">
            <Input
              label="Backup code"
              type="text"
              placeholder="XXXX-XXXX"
              value={backupCode}
              onChange={(e) => setBackupCode(e.target.value.toUpperCase())}
              required
              className="text-center font-mono"
            />
            
            <div className="text-center">
              <button
                onClick={() => setMode('otp')}
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                Use authenticator app instead
              </button>
            </div>
          </div>
        )}

        {/* NEW: Remember device checkbox */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="rememberDevice"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="rememberDevice" className="text-sm text-gray-700">
            Remember this device for 30 days
          </label>
        </div>
        
        <p className="text-xs text-gray-500">
          If checked, you won't need to enter 2FA code from this device for 30 days
        </p>

        <Button
          onClick={handleVerify}
          loading={loading}
          disabled={mode === 'otp' ? token.length !== 6 : !backupCode.trim()}
          className="w-full"
        >
          Verify & Continue
        </Button>
      </div>
    </Modal>
  );
}