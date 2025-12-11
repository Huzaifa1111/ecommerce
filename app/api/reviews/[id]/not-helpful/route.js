// app/api/reviews/[id]/not-helpful/route.js
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { getUserIdFromToken } from '@/lib/auth';
import Review from '@/models/Review';
import mongoose from 'mongoose';

export async function POST(request, { params }) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to vote' },
        { status: 401 }
      );
    }

    const { id } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid review ID' },
        { status: 400 }
      );
    }

    const review = await Review.findById(id);
    
    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      );
    }

    // Check if user already voted not helpful
    const alreadyVotedNotHelpful = review.notHelpfulVotes.includes(userId);
    const alreadyVotedHelpful = review.helpfulVotes.includes(userId);

    let updateQuery = {};
    
    if (alreadyVotedNotHelpful) {
      // User is removing their not helpful vote
      updateQuery = {
        $inc: { notHelpful: -1 },
        $pull: { notHelpfulVotes: userId }
      };
    } else if (alreadyVotedHelpful) {
      // User is switching from helpful to not helpful
      updateQuery = {
        $inc: { notHelpful: 1, helpful: -1 },
        $pull: { helpfulVotes: userId },
        $push: { notHelpfulVotes: userId }
      };
    } else {
      // User is voting not helpful for the first time
      updateQuery = {
        $inc: { notHelpful: 1 },
        $push: { notHelpfulVotes: userId }
      };
    }

    const updatedReview = await Review.findByIdAndUpdate(
      id,
      updateQuery,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      helpful: updatedReview.helpful,
      notHelpful: updatedReview.notHelpful,
      userAction: alreadyVotedNotHelpful ? null : 'not-helpful'
    });

  } catch (error) {
    console.error('Not helpful vote error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update vote' },
      { status: 500 }
    );
  }
}