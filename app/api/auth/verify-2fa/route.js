// app/api/auth/verify-2fa/route.js - UPDATED WITH DEVICE TRUST
import { NextResponse } from 'next/server';
import { dbConnect } from '../../../../lib/db-connect';
import User from '../../../../models/User';
import jwt from 'jsonwebtoken';
import { verifyToken } from '@/lib/twoFactor';

export async function POST(request) {
  try {
    await dbConnect();
    
    const { token: otpToken, backupCode, rememberDevice = false } = await request.json();
    
    // Get temporary token from cookies
    const tempToken = request.cookies.get('2fa_temp')?.value;
    
    if (!tempToken) {
      return NextResponse.json(
        { success: false, error: 'Session expired. Please login again.' },
        { status: 401 }
      );
    }

    // Verify temporary token
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Session expired. Please login again.' },
        { status: 401 }
      );
    }

    if (!decoded.requires2FA || decoded.type !== '2fa_temp') {
      return NextResponse.json(
        { success: false, error: 'Invalid session' },
        { status: 401 }
      );
    }

    // Get user with 2FA secret and trusted devices
    const user = await User.findById(decoded.userId)
      .select('+twoFactorSecret +backupCodes +trustedDevices');
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    let isVerified = false;

    // Check OTP token first
    if (otpToken && user.twoFactorSecret) {
      isVerified = verifyToken(user.twoFactorSecret, otpToken);
    }
    
    // If OTP failed, check backup code
    if (!isVerified && backupCode && user.backupCodes?.length > 0) {
      const backupCodeMatch = user.backupCodes.find(
        bc => bc.code === backupCode.toUpperCase() && !bc.used
      );
      
      if (backupCodeMatch) {
        backupCodeMatch.used = true;
        await user.save();
        isVerified = true;
      }
    }

    if (!isVerified) {
      return NextResponse.json(
        { success: false, error: 'Invalid authentication code' },
        { status: 401 }
      );
    }

    // NEW: Add device to trusted devices if "Remember this device" was checked
    if (rememberDevice && decoded.deviceId) {
      user.addTrustedDevice({
        deviceId: decoded.deviceId,
        userAgent: decoded.userAgent,
        ipAddress: decoded.ipAddress
      });
      await user.save();
    }

    // Generate final token
    const finalToken = jwt.sign(
      { 
        userId: user._id,
        role: user.role,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      is2FAEnabled: user.is2FAEnabled,
      phone: user.phone || '',
      avatar: user.avatar || '/default-avatar.png'
    };

    const response = NextResponse.json({
      success: true,
      user: userResponse
    });

    // Set final token and clear temporary token
    response.cookies.set('token', finalToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    
    // Store device ID cookie if device is trusted
    if (rememberDevice && decoded.deviceId) {
      response.cookies.set('device_id', decoded.deviceId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
    }
    
    response.cookies.delete('2fa_temp');

    return response;
  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}