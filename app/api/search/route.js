// app/api/search/route.js - FIXED VERSION
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const category = searchParams.get('category');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort') || 'relevance';
    const limit = parseInt(searchParams.get('limit')) || 20;
    const page = parseInt(searchParams.get('page')) || 1;

    if (!query || query.length < 2) {
      return NextResponse.json({
        success: true,
        products: [],
        suggestions: [],
        total: 0
      });
    }

    // Build search query - FIXED: Better search logic
    const searchRegex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    
    let searchQuery = {
      published: true,
      $or: [
        { name: { $regex: searchRegex } },
        { brand: { $regex: searchRegex } },
        { category: { $regex: searchRegex } },
        { description: { $regex: searchRegex } }
      ]
    };

    // Also search in tags array - FIXED: Proper array search
    const tagsSearch = { tags: { $in: [searchRegex] } };
    searchQuery.$or.push(tagsSearch);

    // Add category filter
    if (category && category !== 'all') {
      searchQuery.category = category;
    }

    // Add price range filter
    if (minPrice || maxPrice) {
      searchQuery.price = {};
      if (minPrice) searchQuery.price.$gte = parseFloat(minPrice);
      if (maxPrice) searchQuery.price.$lte = parseFloat(maxPrice);
    }

    console.log('Search Query:', searchQuery); // Debug log

    // Build sort options
    let sortOptions = {};
    switch (sort) {
      case 'price-low':
        sortOptions = { price: 1 };
        break;
      case 'price-high':
        sortOptions = { price: -1 };
        break;
      case 'rating':
        sortOptions = { averageRating: -1, reviewCount: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'relevance':
      default:
        // Simple relevance based on multiple fields
        sortOptions = { 
          // Prioritize name matches, then brand, then category
          name: 1,
          brand: 1,
          category: 1
        };
        break;
    }

    // Execute search with pagination
    const skip = (page - 1) * limit;
    
    const products = await Product.find(searchQuery)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .select('name brand category price images inventory averageRating reviewCount tags')
      .lean();

    // Get total count for pagination
    const total = await Product.countDocuments(searchQuery);

    console.log('Found products:', products.length); // Debug log

    // Generate search suggestions
    const suggestions = await generateSuggestions(query);

    return NextResponse.json({
      success: true,
      products,
      suggestions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    });

  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { success: false, error: 'Search failed: ' + error.message },
      { status: 500 }
    );
  }
}

async function generateSuggestions(query) {
  try {
    const suggestions = [];
    const searchRegex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    // Get unique brands that match
    const brands = await Product.distinct('brand', {
      published: true,
      brand: { $regex: searchRegex, $options: 'i' }
    });

    // Get unique categories that match  
    const categories = await Product.distinct('category', {
      published: true,
      category: { $regex: searchRegex, $options: 'i' }
    });

    // Get unique tags that match
    const allTags = await Product.distinct('tags', {
      published: true,
      tags: { $in: [searchRegex] }
    });

    // Add brand suggestions
    brands.slice(0, 3).forEach(brand => {
      if (brand) {
        suggestions.push({
          type: 'brand',
          text: brand,
          query: brand
        });
      }
    });

    // Add category suggestions
    categories.slice(0, 3).forEach(category => {
      if (category) {
        suggestions.push({
          type: 'category', 
          text: category,
          query: category
        });
      }
    });

    // Add tag suggestions
    allTags.slice(0, 2).forEach(tag => {
      if (tag) {
        suggestions.push({
          type: 'tag',
          text: tag,
          query: tag
        });
      }
    });

    return suggestions.slice(0, 5);
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return [];
  }
}