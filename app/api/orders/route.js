import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Order from '../../../models/Order';
import Cart from '../../../models/Cart';
import Product from '../../../models/Product';
import { getUserIdFromToken } from '../../../lib/auth';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function GET(request) {
  try {
    await connectToDatabase(); // Add this line
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to view orders' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('items.product'),
      Order.countDocuments({ user: userId })
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Orders fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    const { shippingAddress, paymentMethod } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to create order' },
        { status: 401 }
      );
    }

    // Get user's cart with product validation
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Filter out any items where product is null or doesn't exist
    const validCartItems = cart.items.filter(item => item.product && item.product.price);

    if (validCartItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid products in cart' },
        { status: 400 }
      );
    }

    // If some items were invalid, update the cart
    if (validCartItems.length !== cart.items.length) {
      await Cart.findOneAndUpdate(
        { user: userId },
        { items: validCartItems }
      );
    }

    // Calculate totals using only valid items
    const subtotal = validCartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    const tax = subtotal * 0.1; // 10% tax
    const shipping = subtotal > 50 ? 0 : 10;
    const total = subtotal + tax + shipping;

    // Check inventory for valid items
    for (const item of validCartItems) {
      if (item.product.inventory < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Insufficient inventory for ${item.product.name}` },
          { status: 400 }
        );
      }
    }

    // Create order with only valid items
    const order = await Order.create({
      user: userId,
      items: validCartItems.map(item => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images[0]?.url,
        price: item.product.price,
        quantity: item.quantity
      })),
      subtotal,
      tax,
      shipping,
      total,
      shippingAddress,
      paymentMethod
    });

    // Update inventory for valid items
    for (const item of validCartItems) {
      await Product.findByIdAndUpdate(
        item.product._id,
        { $inc: { inventory: -item.quantity } }
      );
    }

    // Clear cart (or set to only valid items if you want to keep valid ones)
    await Cart.findOneAndUpdate(
      { user: userId },
      { items: [] } // Clear entire cart, or use { items: validCartItems } to keep valid ones
    );

    let clientSecret = null;

    // Create Stripe payment intent if payment method is card
    if (paymentMethod === 'card') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(total * 100), // Convert to cents
        currency: 'usd',
        metadata: {
          orderId: order._id.toString(),
          userId: userId.toString()
        },
      });

      clientSecret = paymentIntent.client_secret;
    }

    await order.populate('items.product');

    return NextResponse.json({
      success: true,
      order,
      clientSecret,
      message: validCartItems.length !== cart.items.length ? 'Some invalid items were removed from your cart' : undefined
    }, { status: 201 });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create order: ' + error.message },
      { status: 500 }
    );
  }
}


// app/api/orders/route.js - Update the order creation part
// Create order with manually generated order number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${timestamp}-${random}`;
};

const order = await Order.create({
  user: userId,
  orderNumber: generateOrderNumber(), // Add this line
  items: validCartItems.map(item => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images[0]?.url,
    price: item.product.price,
    quantity: item.quantity
  })),
  subtotal,
  tax,
  shipping,
  total,
  shippingAddress,
  paymentMethod,
  paymentStatus: paymentMethod === 'card' ? 'pending' : 'paid',
  orderStatus: 'pending'
});