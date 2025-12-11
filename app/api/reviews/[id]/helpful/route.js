
// app/api/reviews/[id]/helpful/route.js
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

    // Check if user already voted helpful
    const alreadyVotedHelpful = review.helpfulVotes.includes(userId);
    const alreadyVotedNotHelpful = review.notHelpfulVotes.includes(userId);

    let updateQuery = {};
    
    if (alreadyVotedHelpful) {
      // User is removing their helpful vote
      updateQuery = {
        $inc: { helpful: -1 },
        $pull: { helpfulVotes: userId }
      };
    } else if (alreadyVotedNotHelpful) {
      // User is switching from not helpful to helpful
      updateQuery = {
        $inc: { helpful: 1, notHelpful: -1 },
        $pull: { notHelpfulVotes: userId },
        $push: { helpfulVotes: userId }
      };
    } else {
      // User is voting helpful for the first time
      updateQuery = {
        $inc: { helpful: 1 },
        $push: { helpfulVotes: userId }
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
      userAction: alreadyVotedHelpful ? null : 'helpful'
    });

  } catch (error) {
    console.error('Helpful vote error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update vote' },
      { status: 500 }
    );
  }
}