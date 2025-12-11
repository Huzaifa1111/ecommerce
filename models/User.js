// models/User.js - SIMPLIFIED
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: function() {
      return this.authProvider === 'local';
    },
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  
  // SIMPLIFIED: 2FA fields
  is2FAEnabled: {
    type: Boolean,
    default: false
  },
  // Remove trustedDevices - we don't need them
  twoFactorSecret: {
    type: String,
    select: false
  },
  
  approvedAt: Date,
  rejectedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  avatar: {
    type: String,
    default: '/default-avatar.png'
  },
  
  // OAuth fields
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },

  // Wishlist field
  wishlist: {
    type: [{
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      addedAt: {
        type: Date,
        default: Date.now
      }
    }],
    default: []
  }
}, {
  timestamps: true,
  collection: 'users'
});

// Hash password before saving (only for local auth)
UserSchema.pre('save', async function(next) {
  if (this.authProvider !== 'local' || !this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Auto-approve admin users and Google OAuth users
UserSchema.pre('save', function(next) {
  if ((this.role === 'admin' || this.authProvider === 'google') && this.isNew) {
    this.status = 'approved';
    this.approvedAt = new Date();
  }
  next();
});

// Compare password method (only for local auth)
UserSchema.methods.matchPassword = async function(enteredPassword) {
  if (this.authProvider !== 'local') {
    return false;
  }
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.models.User || mongoose.model('User', UserSchema);