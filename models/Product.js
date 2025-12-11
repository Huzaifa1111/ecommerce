// models/Product.js - ENSURE TAGS ARE PROPERLY DEFINED
import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true,
    maxlength: [100, 'Product name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price cannot be negative']
  },
  comparePrice: {
    type: Number,
    min: [0, 'Compare price cannot be negative']
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    publicId: String,
    alt: String,
    width: Number,
    height: Number
  }],
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    enum: [
      'smartphones', 'laptops', 'tablets', 'headphones', 'smartwatches',
      'cameras', 'gaming', 'accessories', 'electronics', 'clothing', 
      'books', 'home', 'sports', 'beauty'
    ]
  },
  subcategory: String,
  brand: {
    type: String,
    required: [true, 'Please provide a brand'],
    trim: true
  },
  inventory: {
    type: Number,
    required: true,
    min: [0, 'Inventory cannot be negative'],
    default: 0
  },
  sku: {
    type: String,
    unique: true,
    sparse: true
  },
  tags: {
    type: [String],
    default: [],
    index: true // Add index for better tag search performance
  },
  featured: {
    type: Boolean,
    default: false
  },
  published: {
    type: Boolean,
    default: true
  },
  specifications: mongoose.Schema.Types.Mixed,
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
    set: val => Math.round(val * 10) / 10
  },
  reviewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  collection: 'products'
});

// Create indexes for better search performance
ProductSchema.index({ name: 1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ category: 1 });
ProductSchema.index({ tags: 1 });
ProductSchema.index({ published: 1 });
ProductSchema.index({ name: 'text', brand: 'text', category: 'text', tags: 'text' });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);