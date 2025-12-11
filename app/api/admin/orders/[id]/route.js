import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Order from '@/models/Order';
import mongoose from 'mongoose';

export async function GET(request) {
  try {
    console.log('🔍 ADMIN: Starting order fetch...');
    
    // ✅ FIX: Get ID from URL path
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const id = pathSegments[pathSegments.length - 1];
    
    console.log('🔍 ADMIN: URL:', request.url);
    console.log('🔍 ADMIN: Extracted ID:', id);

    if (!id || id.trim() === '') {
      console.log('❌ ADMIN: No ID provided');
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    console.log('🔍 ADMIN: Database connected');

    // Try to find by _id (ObjectId) first
    let order = null;
    let searchMethod = 'unknown';
    
    // Check if it looks like a MongoDB ObjectId (24 hex chars)
    if (mongoose.Types.ObjectId.isValid(id) && id.length === 24) {
      console.log('🔍 ADMIN: Searching by _id (ObjectId)');
      searchMethod = '_id';
      order = await Order.findById(id)
        .populate('items.product', 'name image price sku')
        .populate('user', 'name email');
    } 
    // If not found or not a valid ObjectId, try by orderNumber
    else {
      console.log('🔍 ADMIN: Searching by orderNumber');
      searchMethod = 'orderNumber';
      order = await Order.findOne({ orderNumber: id })
        .populate('items.product', 'name image price sku')
        .populate('user', 'name email');
      
      // If still not found, try as string _id
      if (!order) {
        console.log('🔍 ADMIN: Searching by _id as string');
        searchMethod = '_id string';
        order = await Order.findOne({ _id: id })
          .populate('items.product', 'name image price sku')
          .populate('user', 'name email');
      }
    }

    if (!order) {
      console.log(`❌ ADMIN: Order not found (searched by: ${searchMethod})`);
      return NextResponse.json(
        { 
          success: false, 
          error: `Order not found with ${searchMethod}: ${id}`,
          searchMethod,
          id,
          idLength: id.length
        },
        { status: 404 }
      );
    }

    console.log(`✅ ADMIN: Order found (by ${searchMethod}):`, {
      _id: order._id,
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus
    });

    // Format the response
    const orderData = {
      _id: order._id,
      orderNumber: order.orderNumber || `ORDER-${order._id.toString().slice(-6)}`,
      user: order.user || null,
      items: order.items || [],
      subtotal: order.subtotal || 0,
      shippingFee: order.shippingFee || 0,
      tax: order.tax || 0,
      total: order.total || 0,
      orderStatus: order.orderStatus || 'pending',
      paymentStatus: order.paymentStatus || 'pending',
      paymentMethod: order.paymentMethod || 'cod',
      shippingAddress: order.shippingAddress || {},
      notes: order.notes || '',
      createdAt: order.createdAt || new Date(),
      updatedAt: order.updatedAt || new Date(),
    };

    return NextResponse.json({
      success: true,
      order: orderData,
      searchMethod,
      foundBy: searchMethod
    });
  } catch (error) {
    console.error('❌ ADMIN: Order fetch error:', error);
    console.error('❌ ADMIN: Error stack:', error.stack);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch order: ' + error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}