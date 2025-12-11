import { NextResponse } from 'next/server';
import connectToDatabase from '../../../../lib/mongodb';
import User from '../../../../models/User';
import jwt from 'jsonwebtoken';

export async function POST(request) {
  try {
    console.log('🔄 Register API called');
    
    await connectToDatabase();
    console.log('✅ Database connected');

    const { name, email, password, role = 'user' } = await request.json();
    console.log('📝 Registration data:', { name, email, role });

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists');
      return NextResponse.json(
        { success: false, error: 'User already exists' },
        { status: 400 }
      );
    }

    // Create user - admin users will be auto-approved via the pre-save hook
    console.log('👤 Creating user...');
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    const isAdmin = role === 'admin';
    const statusMessage = isAdmin 
      ? 'Registration successful! Admin account created.' 
      : 'Registration successful! Waiting for admin approval.';

    console.log(`✅ User created: ${user.email}, Role: ${user.role}, Status: ${user.status}`);

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    };

    const response = NextResponse.json({
      success: true,
      user: userResponse,
      message: statusMessage
    });

    // Set cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    console.log('🎉 Registration completed');
    return response;

  } catch (error) {
    console.error('💥 Registration error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Server error',
        details: error.message 
      },
      { status: 500 }
    );
  }
}