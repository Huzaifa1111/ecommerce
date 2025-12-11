// app/api/search/debug/route.js - CREATE THIS FILE
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || 'samsung';

    // Test different search approaches
    const searchRegex = new RegExp(query, 'i');

    // Approach 1: Basic search
    const basicSearch = await Product.find({
      published: true,
      $or: [
        { name: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
        { tags: { $in: [searchRegex] } }
      ]
    }).select('name brand category tags').lean();

    // Approach 2: Brand only
    const brandSearch = await Product.find({
      published: true,
      brand: searchRegex
    }).select('name brand').lean();

    // Approach 3: Tags only
    const tagsSearch = await Product.find({
      published: true,
      tags: { $in: [searchRegex] }
    }).select('name tags').lean();

    // Get all products count
    const totalProducts = await Product.countDocuments({ published: true });

    // Get all unique brands
    const allBrands = await Product.distinct('brand', { published: true });
    const allCategories = await Product.distinct('category', { published: true });
    const allTags = await Product.distinct('tags', { published: true });

    return NextResponse.json({
      success: true,
      debug: {
        query,
        searchRegex: searchRegex.toString(),
        totalProducts,
        allBrands,
        allCategories,
        allTags,
        results: {
          basicSearch: {
            count: basicSearch.length,
            products: basicSearch
          },
          brandSearch: {
            count: brandSearch.length, 
            products: brandSearch
          },
          tagsSearch: {
            count: tagsSearch.length,
            products: tagsSearch
          }
        }
      }
    });

  } catch (error) {
    console.error('Debug search error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}