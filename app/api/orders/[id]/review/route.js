import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { getUserIdFromToken } from '@/lib/auth';
import Order from '@/models/Order';
import mongoose from 'mongoose';

export async function PUT(request, { params }) {
  try {
    await connectToDatabase();
    
    const { id } = await params;
    const { productId, reviewed } = await request.json();

    // ✅ USE YOUR CUSTOM AUTH FUNCTION
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to update order' },
        { status: 401 }
      );
    }

    // Validate IDs
    if (!id || !productId) {
      return NextResponse.json(
        { success: false, error: 'Order ID and Product ID are required' },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid ID format' },
        { status: 400 }
      );
    }

    // Find user's order
    const order = await Order.findOne({ 
      _id: id, 
      user: userId // ✅ Use userId from your auth
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update reviewed status for the specific product
    const itemIndex = order.items.findIndex(item => 
      item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Product not found in this order' },
        { status: 404 }
      );
    }

    order.items[itemIndex].reviewed = reviewed;
    await order.save();

    return NextResponse.json({
      success: true,
      message: 'Review status updated successfully'
    });
  } catch (error) {
    console.error('Review status update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update review status' },
      { status: 500 }
    );
  }
}