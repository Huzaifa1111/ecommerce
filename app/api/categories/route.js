// app/api/categories/route.js
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Category from '@/models/Category';

export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured');
    const active = searchParams.get('active') !== 'false'; // default to true

    let query = {};
    
    if (active) {
      query.active = true;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    const categories = await Category.find(query)
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    // If no categories exist in database, create default ones
    if (categories.length === 0) {
      const defaultCategories = await createDefaultCategories();
      return NextResponse.json({
        success: true,
        categories: defaultCategories
      });
    }

    return NextResponse.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Categories fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const body = await request.json();
    
    const category = await Category.create(body);

    return NextResponse.json({
      success: true,
      category
    }, { status: 201 });

  } catch (error) {
    console.error('Category creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

// Helper function to create default categories
async function createDefaultCategories() {
  const defaultCategories = [
    {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Latest smartphones and mobile devices',
      featured: true,
      sortOrder: 1
    },
    {
      name: 'Laptops',
      slug: 'laptops',
      description: 'Laptops, notebooks and computing devices',
      featured: true,
      sortOrder: 2
    },
    {
      name: 'Tablets',
      slug: 'tablets',
      description: 'Tablets and portable devices',
      featured: true,
      sortOrder: 3
    },
    {
      name: 'Headphones',
      slug: 'headphones',
      description: 'Audio devices and headphones',
      featured: true,
      sortOrder: 4
    },
    {
      name: 'Smart Watches',
      slug: 'smartwatches',
      description: 'Wearable technology and smart watches',
      featured: false,
      sortOrder: 5
    },
    {
      name: 'Cameras',
      slug: 'cameras',
      description: 'Digital cameras and photography equipment',
      featured: false,
      sortOrder: 6
    },
    {
      name: 'Gaming',
      slug: 'gaming',
      description: 'Gaming consoles and accessories',
      featured: false,
      sortOrder: 7
    },
    {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Electronics accessories and peripherals',
      featured: false,
      sortOrder: 8
    }
  ];

  try {
    const createdCategories = await Category.insertMany(defaultCategories);
    return createdCategories;
  } catch (error) {
    console.error('Error creating default categories:', error);
    return [];
  }
}