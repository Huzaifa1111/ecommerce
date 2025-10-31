import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import User from '../../../models/User';

export async function POST(request) {
  try {
    console.log('🔧 DEBUG: Starting registration process...');
    
    // Test database connection first
    console.log('🔧 DEBUG: Testing database connection...');
    await connectToDatabase();
    console.log('✅ DEBUG: Database connected successfully');
    
    const body = await request.json();
    console.log('🔧 DEBUG: Request body:', body);
    
    const { name, email, password } = body;

    if (!name || !email || !password) {
      console.log('❌ DEBUG: Missing required fields');
      return NextResponse.json({
        success: false,
        error: 'All fields are required'
      }, { status: 400 });
    }

    console.log('🔧 DEBUG: Checking if user exists...');
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ DEBUG: User already exists');
      return NextResponse.json({
        success: false,
        error: 'User already exists'
      }, { status: 400 });
    }

    console.log('🔧 DEBUG: Creating new user...');
    const user = await User.create({
      name,
      email,
      password,
    });

    console.log('✅ DEBUG: User created successfully:', user.email);

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    }, { status: 201 });

  } catch (error) {
    console.error('❌ DEBUG - Registration error:', error);
    return NextResponse.json({
      success: false,
      error: 'Registration failed',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}