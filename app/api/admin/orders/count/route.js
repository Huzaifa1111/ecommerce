import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Order from '@/models/Order';

export async function GET() {
  try {
    console.log('📊 Fetching orders count...');
    
    // Connect to database
    await connectToDatabase();
    
    // Get counts for all orders
    const totalOrders = await Order.countDocuments();
    
    // Get counts by status
    const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
    const confirmedOrders = await Order.countDocuments({ orderStatus: 'confirmed' });
    const processingOrders = await Order.countDocuments({ orderStatus: 'processing' });
    const shippedOrders = await Order.countDocuments({ orderStatus: 'shipped' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'delivered' });
    const cancelledOrders = await Order.countDocuments({ orderStatus: 'cancelled' });
    
    // Calculate today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });
    
    // Calculate this month's orders
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const thisMonthsOrders = await Order.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    console.log(`✅ Orders count - Total: ${totalOrders}, Today: ${todaysOrders}`);

    return NextResponse.json({ 
      success: true,
      counts: {
        total: totalOrders,
        byStatus: {
          pending: pendingOrders,
          confirmed: confirmedOrders,
          processing: processingOrders,
          shipped: shippedOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        todays: todaysOrders,
        thisMonths: thisMonthsOrders
      }
    });
    
  } catch (error) {
    console.error('❌ Get orders count error:', error);
    return NextResponse.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
}