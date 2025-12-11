import { NextResponse } from 'next/server';
import connectToDatabase from '../../../lib/mongodb';
import Cart from '../../../models/Cart';
import Product from '../../../models/Product';

// Auth utility function (define it once at the top)
async function getUserIdFromToken(request) {
  try {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return null;
    }

    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId;
  } catch (error) {
    return null;
  }
}

export async function GET(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json({ success: true, items: [] });
    }

    let cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }

    return NextResponse.json({
      success: true,
      items: cart.items
    });
  } catch (error) {
    console.error('Cart fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    const { productId, quantity = 1 } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to add to cart' },
        { status: 401 }
      );
    }

    // Verify product exists and has inventory
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    if (product.inventory < quantity) {
      return NextResponse.json(
        { success: false, error: 'Insufficient inventory' },
        { status: 400 }
      );
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      if (product.inventory < newQuantity) {
        return NextResponse.json(
          { success: false, error: 'Insufficient inventory' },
          { status: 400 }
        );
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        price: product.price
      });
    }

    await cart.save();
    await cart.populate('items.product');

    return NextResponse.json({
      success: true,
      items: cart.items
    });
  } catch (error) {
    console.error('Cart add error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add to cart' },
      { status: 500 }
    );
  }
}


export async function DELETE(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to modify cart' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (productId) {
      // Remove specific item
      await Cart.findOneAndUpdate(
        { user: userId },
        { $pull: { items: { product: productId } } }
      );
    } else {
      // Clear entire cart
      await Cart.findOneAndUpdate(
        { user: userId },
        { items: [] }
      );
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    return NextResponse.json({
      success: true,
      items: cart?.items || []
    });
  } catch (error) {
    console.error('Cart delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}

