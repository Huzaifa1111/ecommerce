import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Cart from '../../../models/Cart';
import Order from '../../../models/Order';
import Product from '../../../models/Product';
import { getUserIdFromToken } from '../../../lib/auth';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    const { shippingAddress, paymentMethod } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to checkout' },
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

    // Filter out invalid products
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

    // Generate order number
    const generateOrderNumber = () => {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      return `ORD-${timestamp}-${random}`;
    };

    // ✅ FIXED: Set proper payment status based on payment method
    const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'paid';
    const orderStatus = paymentMethod === 'cod' ? 'confirmed' : 'pending';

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
      paymentStatus, // ✅ FIXED: COD: 'pending', Card: 'paid'
      orderStatus    // ✅ FIXED: COD: 'confirmed', Card: 'pending'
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

    // Create Stripe payment intent only for card payments
    if (paymentMethod === 'card') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(total * 100),
        currency: 'usd',
        metadata: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          userId: userId.toString()
        },
      });

      clientSecret = paymentIntent.client_secret;
      
      // ✅ FIXED: Update order payment status to paid for card payments
      await Order.findByIdAndUpdate(order._id, {
        paymentStatus: 'paid',
        paymentResult: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          update_time: new Date().toISOString()
        }
      });
    }

    await order.populate('items.product');

    return NextResponse.json({
      success: true,
      order,
      clientSecret,
      paymentMethod,
      requiresPayment: paymentMethod === 'card'
    }, { status: 201 });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: 'Checkout failed: ' + error.message },
      { status: 500 }
    );
  }
}