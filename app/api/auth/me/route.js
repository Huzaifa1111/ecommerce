// /app/api/auth/me/route.js - UPDATED VERSION
import { NextResponse } from 'next/server';
import connectToDatabase from '../../../../lib/mongodb';
import User from '../../../../models/User';
import { getUserIdFromToken } from '@/lib/auth';
import jwt from 'jsonwebtoken';

export async function GET(request) {
  try {
    await connectToDatabase();
    
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, user: null });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -twoFactorSecret -backupCodes');

    if (!user) {
      return NextResponse.json({ success: false, user: null });
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '', // ✅ Added
        avatar: user.avatar || '/default-avatar.png', // ✅ Added with default
        is2FAEnabled: user.is2FAEnabled || false, // ✅ Added
        status: user.status,
        authProvider: user.authProvider || 'local'
      }
    });
  } catch (error) {
    console.error('GET /api/auth/me error:', error);
    return NextResponse.json({ 
      success: false, 
      user: null,
      error: error.message 
    });
  }
}

export async function PUT(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to update profile' },
        { status: 401 }
      );
    }

    const { name, phone, avatar } = await request.json();
    
    // Validate name
    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      );
    }

    // Update user with all fields
    const updateData = {
      name: name.trim(),
      ...(phone !== undefined && { phone: phone || null }), // ✅ Handle phone (can be empty)
      ...(avatar !== undefined && { avatar: avatar || '/default-avatar.png' }) // ✅ Handle avatar
    };

    console.log('Updating user with data:', updateData);

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { 
        new: true, 
        runValidators: true 
      }
    ).select('-password -twoFactorSecret -backupCodes');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        avatar: user.avatar || '/default-avatar.png',
        role: user.role,
        is2FAEnabled: user.is2FAEnabled || false,
        status: user.status
      }
    });
  } catch (error) {
    console.error('PUT /api/auth/me error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}