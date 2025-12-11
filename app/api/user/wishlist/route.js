// app/api/user/wishlist/route.js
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

export async function POST(request) {
  try {
    console.log('Starting wishlist POST request...');
    
    // Connect to database
    await connectToDatabase();
    console.log('Database connected');
    
    // Get user ID from token
    const userId = await getUserIdFromToken(request);
    console.log('User ID:', userId);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to add to wishlist' },
        { status: 401 }
      );
    }

    // Parse request body
    const { productId } = await request.json();
    console.log('Product ID:', productId);

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Verify product exists
    const product = await Product.findById(productId);
    console.log('Product found:', !!product);
    
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Find user
    const user = await User.findById(userId);
    console.log('User found:', !!user);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Initialize wishlist if it doesn't exist
    if (!user.wishlist) {
      user.wishlist = [];
      console.log('Initialized empty wishlist');
    }

    // Check if product is already in wishlist
    const isAlreadyInWishlist = user.wishlist.some(
      item => item.product && item.product.toString() === productId
    );
    console.log('Already in wishlist:', isAlreadyInWishlist);

    if (isAlreadyInWishlist) {
      // Instead of returning an error, just return success since it's already there
      console.log('Product already in wishlist, returning current state');
      await user.populate('wishlist.product');
      
      return NextResponse.json({
        success: true,
        wishlist: user.wishlist,
        message: 'Product is already in your wishlist'
      });
    }

    // Add to wishlist
    user.wishlist.push({
      product: productId,
      addedAt: new Date()
    });

    await user.save();
    console.log('User saved with updated wishlist');

    // Populate the wishlist to return full product data
    await user.populate('wishlist.product');
    console.log('Wishlist populated');

    return NextResponse.json({
      success: true,
      wishlist: user.wishlist,
      message: 'Product added to wishlist'
    });

  } catch (error) {
    console.error('Wishlist POST error details:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to add to wishlist',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    console.log('Starting wishlist DELETE request...');
    
    await connectToDatabase();
    console.log('Database connected');
    
    const userId = await getUserIdFromToken(request);
    console.log('User ID:', userId);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please login to modify wishlist' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    console.log('Product ID to remove:', productId);

    const user = await User.findById(userId);
    console.log('User found:', !!user);

    // Initialize wishlist if it doesn't exist
    if (!user.wishlist) {
      user.wishlist = [];
    }

    if (productId) {
      // Remove specific item
      user.wishlist = user.wishlist.filter(
        item => item.product && item.product.toString() !== productId
      );
      console.log('Item removed from wishlist');
    } else {
      // Clear entire wishlist
      user.wishlist = [];
      console.log('Wishlist cleared');
    }

    await user.save();
    await user.populate('wishlist.product');

    return NextResponse.json({
      success: true,
      wishlist: user.wishlist,
      message: productId ? 'Product removed from wishlist' : 'Wishlist cleared'
    });
  } catch (error) {
    console.error('Wishlist DELETE error details:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update wishlist',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    console.log('Starting wishlist GET request...');
    
    await connectToDatabase();
    
    const userId = await getUserIdFromToken(request);
    console.log('User ID for GET:', userId);
    
    if (!userId) {
      return NextResponse.json({ success: true, wishlist: [] });
    }

    const user = await User.findById(userId)
      .populate('wishlist.product')
      .select('wishlist');

    if (!user) {
      return NextResponse.json({ success: true, wishlist: [] });
    }

    // Initialize wishlist if it doesn't exist
    if (!user.wishlist) {
      user.wishlist = [];
    }

    // Filter out any products that might have been deleted
    const validWishlist = user.wishlist.filter(item => item.product !== null);

    return NextResponse.json({
      success: true,
      wishlist: validWishlist
    });
  } catch (error) {
    console.error('Wishlist GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}