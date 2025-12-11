import { NextResponse } from 'next/server';
import Contact from '@/models/Contact';
import dbConnect from '@/lib/mongodb';

export async function POST(request) {
  try {
    await dbConnect();

    const { name, email, subject, message } = await request.json();

    // Basic validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Get IP address (optional)
    const ipAddress = request.headers.get('x-forwarded-for') || 'Unknown';

    // Save to database
    const contactMessage = await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      ipAddress
    });

    // Log the submission (you'll see this in your server logs)
    console.log('📧 CONTACT FORM SUBMISSION RECEIVED:');
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Subject:', subject);
    console.log('Message:', message);
    console.log('Time:', new Date().toLocaleString());
    console.log('---');

    return NextResponse.json(
      { 
        success: true, 
        message: 'Thank you for your message! We have received it and will get back to you soon.',
        messageId: contactMessage._id
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Contact form error:', error);
    
    return NextResponse.json(
      { error: 'Failed to submit message. Please try again later.' },
      { status: 500 }
    );
  }
}

// GET all contact messages (for admin)
export async function GET(request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const adminKey = searchParams.get('adminKey');
    
    // Simple admin authentication
    if (adminKey !== process.env.ADMIN_SECRET_KEY) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const messages = await Contact.find().sort({ createdAt: -1 });
    
    return NextResponse.json({ messages });
    
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}