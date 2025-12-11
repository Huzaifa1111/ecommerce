// app/api/user/two-factor/route.js - ONLY FOR SETUP
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { getUserIdFromToken } from '@/lib/auth';
import { generateSecret, verifyToken, generateQRCodeDataURL } from '@/lib/twoFactor';

// GET: Get 2FA status and QR code for setup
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
    const user = await User.findById(userId).select('is2FAEnabled twoFactorSecret');
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    if (user.is2FAEnabled) {
      return NextResponse.json({
        success: true,
        is2FAEnabled: true,
        message: '2FA is already enabled'
      });
    }

    // Generate new secret for setup
    const secretData = generateSecret(user.email);
    const qrCodeDataURL = await generateQRCodeDataURL(secretData.otpauth_url);

    return NextResponse.json({
      success: true,
      is2FAEnabled: false,
      secret: secretData.secret,
      qrCode: qrCodeDataURL
    });
  } catch (error) {
    console.error('2FA setup error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}

// POST: Verify and enable 2FA (ONLY ONCE during setup)
export async function POST(request) {
  try {
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { token, secret } = await request.json();
    
    if (!token || !secret) {
      return NextResponse.json(
        { success: false, error: 'Token and secret are required' },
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

    // Verify the token
    const isValid = verifyToken(secret, token);
    
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid 2FA code. Please try again.' },
        { status: 400 }
      );
    }

    // Enable 2FA (this is the ONE TIME setup)
    user.is2FAEnabled = true;
    user.twoFactorSecret = secret;
    await user.save();

    return NextResponse.json({
      success: true,
      message: '2FA has been successfully enabled!'
    });
  } catch (error) {
    console.error('Enable 2FA error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}

// DELETE: Disable 2FA
export async function DELETE(request) {
  try {
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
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

    // Disable 2FA
    user.is2FAEnabled = false;
    user.twoFactorSecret = undefined;
    await user.save();

    return NextResponse.json({
      success: true,
      message: '2FA has been disabled'
    });
  } catch (error) {
    console.error('Disable 2FA error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}