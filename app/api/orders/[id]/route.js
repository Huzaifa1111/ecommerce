import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { getUserIdFromToken, getUserRoleFromToken } from '@/lib/auth'; // ✅ ADD getUserRoleFromToken
import Order from '@/models/Order';
import mongoose from 'mongoose';

export async function PUT(request, { params }) {
  try {
    await connectToDatabase();
    
    // ✅ FIX: Properly destructure params
    const { id } = await params;
    const { orderStatus, paymentStatus } = await request.json();

    console.log('🔧 UPDATE ORDER - ID:', id);
    console.log('🔧 UPDATE ORDER - New Status:', orderStatus);
    console.log('🔧 UPDATE ORDER - Payment Status:', paymentStatus);

    // Check if ID is provided
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log('❌ Invalid ObjectId format:', id);
      return NextResponse.json(
        { success: false, error: 'Invalid order ID format' },
        { status: 400 }
      );
    }

    // Check if order exists
    const existingOrder = await Order.findById(id);
    if (!existingOrder) {
      console.log('❌ Order not found in database with ID:', id);
      return NextResponse.json(
        { success: false, error: `Order not found with ID: ${id}` },
        { status: 404 }
      );
    }

    console.log('✅ Order found:', existingOrder.orderNumber);
    console.log('✅ Current payment method:', existingOrder.paymentMethod);
    console.log('✅ Current payment status:', existingOrder.paymentStatus);

    // ✅ FIXED: Handle COD payment status when order is delivered
    let updateData = {};
    
    if (orderStatus) {
      // Validate the new status
      const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(orderStatus)) {
        return NextResponse.json(
          { success: false, error: `Invalid status: ${orderStatus}. Must be one of: ${validStatuses.join(', ')}` },
          { status: 400 }
        );
      }
      updateData.orderStatus = orderStatus;
      
      // ✅ FIXED: Auto-update payment status for COD orders when delivered
      if (orderStatus === 'delivered' && existingOrder.paymentMethod === 'cod' && existingOrder.paymentStatus === 'pending') {
        updateData.paymentStatus = 'paid';
        console.log('✅ Auto-updating COD payment status to "paid" for delivered order');
      }
    }
    
    if (paymentStatus) {
      const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
      if (!validPaymentStatuses.includes(paymentStatus)) {
        return NextResponse.json(
          { success: false, error: `Invalid payment status: ${paymentStatus}. Must be one of: ${validPaymentStatuses.join(', ')}` },
          { status: 400 }
        );
      }
      updateData.paymentStatus = paymentStatus;
    }

    // Update the order
    const order = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('items.product').populate('user', 'name email');

    console.log('✅ Order updated successfully:', {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod
    });

    return NextResponse.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('❌ Order update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order: ' + error.message },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  try {
    await connectToDatabase();
    
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid order ID format' },
        { status: 400 }
      );
    }

    // ✅ UPDATED: Get user ID AND role
    const userId = await getUserIdFromToken(request);
    const userRole = await getUserRoleFromToken(request); // ✅ NEW: Get user role
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to view order details' },
        { status: 401 }
      );
    }

    // ✅ FIXED: Admin can view any order, regular users can only view their own
    let query = { _id: id };
    
    if (userRole !== 'admin') {
      // Regular users can only see their own orders
      query.user = userId;
    }

    // Find order with appropriate permissions
    const order = await Order.findOne(query)
      .populate('items.product')
      .populate('user', 'name email');

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Order fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}