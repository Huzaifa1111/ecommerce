// lib/auth.js
import jwt from 'jsonwebtoken';

export async function getUserIdFromToken(request) {
  try {
    // Try to get token from cookies
    const token = request.cookies.get('token')?.value;

    if (!token) {
      // If no token in cookies, check Authorization header
      const authHeader = request.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const tokenFromHeader = authHeader.substring(7);
        const decoded = jwt.verify(tokenFromHeader, process.env.JWT_SECRET);
        return decoded.userId;
      }
      return null;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId;
  } catch (error) {
    console.error('Token verification error:', error.message);
    return null;
  }
}

export function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}

// Helper function to get full user data from token
export async function getUserFromToken(request) {
  try {
    const userId = await getUserIdFromToken(request);
    if (!userId) return null;

    // Import and fetch user from database
    const User = (await import('@/models/User')).default;
    const connectToDatabase = (await import('@/lib/mongodb')).default;
    
    await connectToDatabase();
    const user = await User.findById(userId).select('-password');
    return user;
  } catch (error) {
    console.error('Get user from token error:', error);
    return null;
  }
}


// lib/auth.js - Add this function

export async function getUserRoleFromToken(request) {
  try {
    // Try to get token from cookies
    const token = request.cookies.get('token')?.value;

    if (!token) {
      // If no token in cookies, check Authorization header
      const authHeader = request.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const tokenFromHeader = authHeader.substring(7);
        const decoded = jwt.verify(tokenFromHeader, process.env.JWT_SECRET);
        return decoded.role || 'user'; // Default to 'user' if no role
      }
      return null;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.role || 'user'; // Default to 'user' if no role
  } catch (error) {
    console.error('Token verification error:', error.message);
    return null;
  }
}