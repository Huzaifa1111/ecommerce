// components/TwoFactorSetup.js - UPDATED
'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function TwoFactorSetup({ 
  qrCodeUrl, 
  secret, 
  onEnable, 
  onCancel,
  isEnabled = false 
}) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: QR code, 2: Verify
  const [backupCodes, setBackupCodes] = useState([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  const handleVerify = async () => {
    if (!token.trim() || token.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/two-factor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await res.json();

      if (data.success) {
        toast.success('2FA enabled successfully!');
        setBackupCodes(data.backupCodes);
        setShowBackupCodes(true);
        if (onEnable) onEnable();
      } else {
        toast.error(data.error || 'Failed to enable 2FA');
      }
    } catch (error) {
      toast.error('Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBackupCodes = () => {
    const codesText = backupCodes.map(bc => bc.code).join('\n');
    const blob = new Blob([`BACKUP CODES - KEEP THESE SAFE!\n\n${codesText}\n\nIMPORTANT: Each code can only be used once.`], {
      type: 'text/plain'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2fa-backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintBackupCodes = () => {
    const printContent = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h1 style="color: #dc2626;">BACKUP CODES - KEEP THESE SAFE!</h1>
        <p style="color: #666; margin-bottom: 20px;">
          Use these codes if you lose access to your authenticator app.<br>
          Each code can only be used once.
        </p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
          ${backupCodes.map(bc => `
            <div style="margin: 10px 0; padding: 10px; background: white; border-radius: 4px; font-family: monospace; font-size: 16px; text-align: center;">
              ${bc.code}
            </div>
          `).join('')}
        </div>
        <p style="color: #666; margin-top: 20px; font-size: 14px;">
          Generated: ${new Date().toLocaleDateString()}
        </p>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  if (showBackupCodes) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Important!</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>Save these backup codes in a safe place. Each code can only be used once.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4">
            {backupCodes.map((bc, index) => (
              <div key={index} className="bg-white p-3 rounded border text-center font-mono text-lg">
                {bc.code}
              </div>
            ))}
          </div>
        </div>

        <div className="flex space-x-4">
          <Button
            onClick={handleDownloadBackupCodes}
            variant="outline"
            className="flex-1"
          >
            Download Codes
          </Button>
          <Button
            onClick={handlePrintBackupCodes}
            variant="outline"
            className="flex-1"
          >
            Print Codes
          </Button>
        </div>

        <div className="text-center">
          <Button
            onClick={() => setShowBackupCodes(false)}
            className="px-6 py-2"
          >
            I've Saved My Backup Codes
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {step === 1 && (
        <>
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Set up Two-Factor Authentication
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Scan the QR code with your authenticator app
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg border mb-4">
              {qrCodeUrl ? (
                <img 
                  src={qrCodeUrl} 
                  alt="QR Code" 
                  className="w-64 h-64"
                  onError={(e) => {
                    console.error('QR Code failed to load');
                    e.target.onerror = null;
                    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24"><rect width="24" height="24" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-family="Arial" font-size="14">QR Code Failed</text></svg>';
                  }}
                />
              ) : (
                <div className="w-64 h-64 flex flex-col items-center justify-center bg-gray-100">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                  <p className="text-gray-500 text-sm">Generating QR code...</p>
                </div>
              )}
            </div>

            <div className="text-center mb-6">
              <p className="text-sm text-gray-600 mb-2">Or enter this code manually:</p>
              <div className="bg-gray-50 px-4 py-2 rounded font-mono text-lg break-all">
                {secret || 'Loading secret...'}
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-1">Recommended apps:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Google Authenticator</li>
                  <li>Authy</li>
                  <li>Microsoft Authenticator</li>
                  <li>LastPass Authenticator</li>
                </ul>
              </div>

              <div className="flex space-x-4">
                <Button
                  onClick={onCancel}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  className="flex-1"
                >
                  I've Scanned the QR Code
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Verify Setup
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <Input
                label="6-digit verification code"
                type="text"
                placeholder="000000"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                pattern="\d{6}"
                required
                className="text-center text-2xl font-mono tracking-widest"
              />
            </div>

            <div className="text-sm text-gray-600">
              <p>Open your authenticator app and enter the 6-digit code shown for "E-Commerce Store".</p>
            </div>

            <div className="flex space-x-4">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleVerify}
                loading={loading}
                disabled={token.length !== 6}
                className="flex-1"
              >
                Verify & Enable
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}