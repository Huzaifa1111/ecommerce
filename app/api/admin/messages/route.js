import { NextResponse } from 'next/server';
import Contact from '@/models/Contact';
import dbConnect from '@/lib/mongodb';

export async function GET() {
  try {
    await dbConnect();
    
    // For development, let's make it simple - no auth required
    // In production, you should add proper admin authentication
    const messages = await Contact.find().sort({ createdAt: -1 });
    
    return NextResponse.json({ 
      success: true,
      messages 
    });
    
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Server error' 
    }, { status: 500 });
  }
}