// app/api/reviews/route.js
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { getUserIdFromToken } from '@/lib/auth';
import Review from '@/models/Review';
import Order from '@/models/Order';
import Product from '@/models/Product';
import mongoose from 'mongoose';

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - Please login to submit a review' }, 
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, orderId, rating, title, comment, images } = body;

    console.log('📝 Review submission data:', {
      userId,
      productId,
      orderId,
      rating,
      title
    });

    // Verify user has purchased the product and order is delivered
    const order = await Order.findOne({
      _id: orderId,
      user: userId,
      orderStatus: 'delivered',
      'items.product': productId
    });

    if (!order) {
      console.log('❌ Order validation failed:', { orderId, userId, productId });
      return NextResponse.json(
        { error: 'Order not found, not delivered, or product not purchased' },
        { status: 400 }
      );
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
      order: orderId
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this product' },
        { status: 400 }
      );
    }

    // Create review - status will be 'approved' by default
    const review = new Review({
      user: userId,
      product: productId,
      order: orderId,
      rating,
      title,
      comment,
      images: images || [],
      isVerified: true,
      status: 'approved' // ✅ EXPLICITLY SET TO APPROVED
    });

    await review.save();
    console.log('✅ Review saved:', review._id);

    // Update order item reviewed status
    await Order.updateOne(
      { 
        _id: orderId,
        'items.product': productId 
      },
      { 
        $set: { 'items.$.reviewed': true } 
      }
    );

    // Update product rating immediately
    await updateProductRating(productId);

    return NextResponse.json(
      { 
        message: 'Review submitted successfully!',
        review: {
          _id: review._id,
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          status: review.status,
          user: review.user,
          createdAt: review.createdAt
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('❌ Review creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create review: ' + error.message },
      { status: 500 }
    );
  }
}

async function updateProductRating(productId) {
  try {
    console.log('🔄 Updating product rating for:', productId);
    
    const reviews = await Review.find({ 
      product: productId, 
      status: 'approved' 
    });
    
    console.log('📊 Found reviews for product:', reviews.length);
    
    if (reviews.length > 0) {
      const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
      const reviewCount = reviews.length;
      
      console.log('📈 New rating:', averageRating, 'Count:', reviewCount);
      
      await Product.findByIdAndUpdate(productId, {
        averageRating: Math.round(averageRating * 10) / 10,
        reviewCount
      });
      
      console.log('✅ Product rating updated');
    } else {
      // Reset if no reviews
      await Product.findByIdAndUpdate(productId, {
        averageRating: 0,
        reviewCount: 0
      });
      console.log('🔄 Product rating reset to 0');
    }
  } catch (error) {
    console.error('❌ Failed to update product rating:', error);
  }
}

// app/api/reviews/route.js - Update the GET function
export async function GET(request) {
  try {
    await connectToDatabase();
    
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    console.log('🔍 Fetching reviews with query:', {
      productId,
      userId,
      page,
      limit
    });

    // ✅ REMOVED: Status filtering - show all reviews since they're auto-approved
    let query = {}; // Empty query to get ALL reviews
    
    if (productId) {
      if (mongoose.Types.ObjectId.isValid(productId)) {
        query.product = new mongoose.Types.ObjectId(productId);
      } else {
        query.product = productId;
      }
    }
    
    if (userId) {
      if (mongoose.Types.ObjectId.isValid(userId)) {
        query.user = new mongoose.Types.ObjectId(userId);
      } else {
        query.user = userId;
      }
    }

    console.log('🔍 MongoDB query:', JSON.stringify(query, null, 2));

    const total = await Review.countDocuments(query);
    console.log('📊 Total reviews found:', total);

    const reviews = await Review.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    console.log('✅ Found reviews after population:', reviews.length);
    
    if (reviews.length > 0) {
      console.log('📝 First review sample:', {
        id: reviews[0]._id,
        rating: reviews[0].rating,
        title: reviews[0].title,
        user: reviews[0].user,
        status: reviews[0].status,
        product: reviews[0].product
      });
    }

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Failed to fetch reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews: ' + error.message },
      { status: 500 }
    );
  }
}