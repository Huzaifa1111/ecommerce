// app/api/auth/login/route.js - SIMPLIFIED (NO 2FA ON LOGIN)
import { NextResponse } from 'next/server';
import connectToDatabase from '../../../../lib/mongodb';
import User from '../../../../models/User';
import jwt from 'jsonwebtoken';

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const { email, password } = await request.json();

    // Find user and include password
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.matchPassword(password))) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if user is approved
    if (user.status !== 'approved') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Your account is pending approval. Please wait for admin approval.' 
        },
        { status: 401 }
      );
    }

    // IMPORTANT CHANGE: Login WITHOUT requiring 2FA even if enabled
    // 2FA is only for setup, not for every login
    const token = jwt.sign(
      { 
        userId: user._id,
        role: user.role,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove password from response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      is2FAEnabled: user.is2FAEnabled || false
    };

    const response = NextResponse.json({
      success: true,
      user: userResponse,
      // Always false - no 2FA required on login
      requires2FA: false
    });

    // Set cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}