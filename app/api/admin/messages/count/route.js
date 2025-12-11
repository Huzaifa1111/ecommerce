import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';

export async function GET() {
  try {
    console.log('📊 Fetching messages count...');
    
    // Connect to database
    await dbConnect();
    
    // Import mongoose to access models
    const mongoose = await import('mongoose');
    
    // Get the Contact model
    const Contact = mongoose.models.Contact;
    
    if (!Contact) {
      console.error('❌ Contact model not found');
      return NextResponse.json({
        success: false,
        error: 'Contact model not available'
      }, { status: 500 });
    }
    
    // Get counts
    const totalMessages = await Contact.countDocuments();
    const newMessages = await Contact.countDocuments({ status: 'new' });
    const readMessages = await Contact.countDocuments({ status: 'read' });
    
    console.log(`✅ Messages count - Total: ${totalMessages}, New: ${newMessages}`);
    
    return NextResponse.json({ 
      success: true,
      counts: {
        total: totalMessages,
        new: newMessages,
        read: readMessages
      }
    });
    
  } catch (error) {
    console.error('❌ Get messages count error:', error);
    return NextResponse.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
}