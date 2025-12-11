import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';

export async function GET() {
  try {
    await connectToDatabase();
    
    // Get all reviews count
    const totalReviews = await Review.countDocuments();
    const approvedReviews = await Review.countDocuments({ status: 'approved' });
    const pendingReviews = await Review.countDocuments({ status: 'pending' });
    
    // Get sample reviews
    const sampleReviews = await Review.find()
      .populate('user', 'name email')
      .populate('product', 'name')
      .limit(5)
      .lean();

    return NextResponse.json({
      debug: {
        totalReviews,
        approvedReviews,
        pendingReviews,
        sampleReviews: sampleReviews.map(r => ({
          id: r._id,
          product: r.product?.name,
          user: r.user?.name,
          rating: r.rating,
          status: r.status,
          title: r.title
        }))
      }
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}