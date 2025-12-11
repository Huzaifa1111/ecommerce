import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';

// Auth utility function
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
      return NextResponse.json({ success: true, wishlist: [] });
    }

    const user = await User.findById(userId)
      .populate('wishlist.product')
      .select('wishlist');

    if (!user) {
      return NextResponse.json({ success: true, wishlist: [] });
    }

    // Filter out any products that might have been deleted
    const validWishlist = user.wishlist.filter(item => item.product !== null);

    return NextResponse.json({
      success: true,
      wishlist: validWishlist
    });
  } catch (error) {
    console.error('Wishlist fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    const { productId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to add to wishlist' },
        { status: 401 }
      );
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const user = await User.findById(userId);

    // Check if product is already in wishlist
    const isAlreadyInWishlist = user.wishlist.some(
      item => item.product.toString() === productId
    );

    if (isAlreadyInWishlist) {
      return NextResponse.json(
        { success: false, error: 'Product is already in your wishlist' },
        { status: 400 }
      );
    }

    // Add to wishlist
    user.wishlist.push({
      product: productId,
      addedAt: new Date()
    });

    await user.save();
    await user.populate('wishlist.product');

    return NextResponse.json({
      success: true,
      wishlist: user.wishlist,
      message: 'Product added to wishlist'
    });
  } catch (error) {
    console.error('Wishlist add error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add to wishlist' },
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
        { success: false, error: 'Please login to modify wishlist' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    const user = await User.findById(userId);

    if (productId) {
      // Remove specific item
      user.wishlist = user.wishlist.filter(
        item => item.product.toString() !== productId
      );
    } else {
      // Clear entire wishlist
      user.wishlist = [];
    }

    await user.save();
    await user.populate('wishlist.product');

    return NextResponse.json({
      success: true,
      wishlist: user.wishlist,
      message: productId ? 'Product removed from wishlist' : 'Wishlist cleared'
    });
  } catch (error) {
    console.error('Wishlist delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update wishlist' },
      { status: 500 }
    );
  }
}