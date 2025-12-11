// components/TrustedDevicesList.js - NEW FILE
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function TrustedDevicesList() {
  const { getTrustedDevices, removeTrustedDevice } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    setLoading(true);
    const result = await getTrustedDevices();
    if (result.success) {
      setDevices(result.devices);
    } else {
      toast.error('Failed to load devices');
    }
    setLoading(false);
  };

  const handleRemoveDevice = async (deviceId) => {
    if (!confirm('Are you sure you want to remove this trusted device?')) {
      return;
    }

    const result = await removeTrustedDevice(deviceId);
    if (result.success) {
      toast.success('Device removed');
      loadDevices(); // Reload the list
    } else {
      toast.error(result.error || 'Failed to remove device');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return <div className="text-center py-4">Loading trusted devices...</div>;
  }

  if (devices.length === 0) {
    return (
      <Card>
        <div className="p-6 text-center">
          <p className="text-gray-600">No trusted devices found.</p>
          <p className="text-sm text-gray-500 mt-2">
            Devices will appear here after you check "Remember this device" during 2FA verification.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4">Trusted Devices</h3>
        <p className="text-sm text-gray-600 mb-4">
          These devices won't require 2FA verification for 30 days
        </p>
        
        <div className="space-y-3">
          {devices.map((device, index) => (
            <div key={device.deviceId} className="border rounded-lg p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">Device {index + 1}</p>
                  <p className="text-sm text-gray-600 truncate max-w-md">
                    {device.userAgent || 'Unknown device'}
                  </p>
                  <p className="text-xs text-gray-500">
                    Last used: {formatDate(device.lastUsed)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Expires: {formatDate(device.expiresAt)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRemoveDevice(device.deviceId)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}