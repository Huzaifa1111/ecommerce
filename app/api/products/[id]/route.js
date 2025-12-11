import { NextResponse } from 'next/server';
import connectToDatabase from '../../../../lib/mongodb';
import Product from '../../../../models/Product';
import mongoose from 'mongoose';

export async function GET(request, { params }) {
  try {
    console.log('🔄 API: Starting product fetch...');
    
    // ✅ FIX: Await the params Promise
    const { id } = await params;
    
    await connectToDatabase();
    console.log('✅ API: Database connected');
    
    console.log('🔍 API: Fetching product with ID:', id);
    console.log('🔍 API: ID type:', typeof id);
    console.log('🔍 API: ID length:', id.length);

    // Check if ID is a valid MongoDB ObjectId (24 character hex string)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log('❌ API: Invalid MongoDB ObjectId format');
      console.log('❌ API: Expected 24 character hex string, got:', id);
      
      // Try to find by other means (like SKU or name) if ObjectId fails
      const productByOther = await Product.findOne({
        $or: [
          { sku: id },
          { name: new RegExp(id, 'i') }
        ]
      });
      
      if (productByOther) {
        console.log('✅ API: Product found by alternative method:', productByOther.name);
        return NextResponse.json({
          success: true,
          product: productByOther
        });
      }
      
      return NextResponse.json(
        { success: false, error: 'Invalid product ID format' },
        { status: 400 }
      );
    }

    console.log('✅ API: Valid ObjectId format');
    
    const product = await Product.findById(id);
    
    if (!product) {
      console.log('❌ API: Product not found in database');
      
      // Debug: List all available product IDs
      const allProducts = await Product.find({}, '_id name').limit(10);
      console.log('🔍 API: Available products:', allProducts);
      
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    console.log('✅ API: Product found successfully:', product.name);
    return NextResponse.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('❌ API: Product fetch error:', error);
    console.error('❌ API: Error stack:', error.stack);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch product: ' + error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    // ✅ FIX: Await the params Promise
    const { id } = await params;
    
    await connectToDatabase();
    
    const body = await request.json();
    
    const product = await Product.findByIdAndUpdate(
      id,
      body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    // ✅ FIX: Await the params Promise
    const { id } = await params;
    
    await connectToDatabase();
    
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Product delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}