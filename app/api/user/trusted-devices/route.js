// app/api/user/trusted-devices/route.js - NEW FILE
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { getUserIdFromToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(userId).select('trustedDevices');
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Clean expired devices
    user.cleanExpiredDevices();
    await user.save();

    return NextResponse.json({
      success: true,
      devices: user.trustedDevices || []
    });
  } catch (error) {
    console.error('Get trusted devices error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { deviceId } = await request.json();
    
    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: 'Device ID required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(userId);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Remove the device
    if (user.trustedDevices) {
      user.trustedDevices = user.trustedDevices.filter(
        device => device.deviceId !== deviceId
      );
      await user.save();
    }

    return NextResponse.json({
      success: true,
      message: 'Device removed successfully'
    });
  } catch (error) {
    console.error('Remove trusted device error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}