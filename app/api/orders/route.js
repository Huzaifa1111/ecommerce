import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Order from '../../../models/Order';
import Cart from '../../../models/Cart';
import Product from '../../../models/Product';
import { getUserIdFromToken } from '../../../lib/auth';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Generate order number function
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${timestamp}-${random}`;
};

export async function GET(request) {
  try {
    await connectToDatabase();
    const userId = await getUserIdFromToken(request);
    
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;

    const skip = (page - 1) * limit;

    // Handle query for admin vs user
    let query = {};
    if (all === 'true') {
      // Admin can see all orders
      query = {};
    } else {
      // Regular user can only see their own orders
      if (!userId) {
        return NextResponse.json(
          { success: false, error: 'Please login to view orders' },
          { status: 401 }
        );
      }
      query = { user: userId };
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('items.product')
        .populate('user', 'name email'),
      Order.countDocuments(query)
    ]);

    return NextResponse.json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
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

    // Get user's cart
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Filter valid items
    const validCartItems = cart.items.filter(item => item.product && item.product.price);

    if (validCartItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid products in cart' },
        { status: 400 }
      );
    }

    // Calculate totals
    const subtotal = validCartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    const tax = subtotal * 0.1;
    const shipping = subtotal > 50 ? 0 : 10;
    const total = subtotal + tax + shipping;

    // Check inventory
    for (const item of validCartItems) {
      if (item.product.inventory < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Insufficient inventory for ${item.product.name}` },
          { status: 400 }
        );
      }
    }

    // Create order
    const order = await Order.create({
      user: userId,
      orderNumber: generateOrderNumber(),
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

    // Update inventory
    for (const item of validCartItems) {
      await Product.findByIdAndUpdate(
        item.product._id,
        { $inc: { inventory: -item.quantity } }
      );
    }

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: userId },
      { items: [] }
    );

    let clientSecret = null;

    // Stripe payment
    if (paymentMethod === 'card') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(total * 100),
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
      clientSecret
    }, { status: 201 });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create order: ' + error.message },
      { status: 500 }
    );
  }
}