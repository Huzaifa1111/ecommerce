// Create this file: app/api/reviews/fix-existing/route.js
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';

export async function GET() {
  try {
    await connectToDatabase();
    
    // Update all pending reviews to approved
    const result = await Review.updateMany(
      { status: 'pending' },
      { $set: { status: 'approved' } }
    );
    
    return NextResponse.json({
      success: true,
      message: `Updated ${result.modifiedCount} reviews from pending to approved`,
      result
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}