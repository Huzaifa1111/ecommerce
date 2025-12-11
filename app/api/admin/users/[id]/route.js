import { NextResponse } from 'next/server';
import connectToDatabase from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import { getUserIdFromToken } from '../../../../../lib/auth';
import mongoose from 'mongoose';

export async function PUT(request, { params }) {
  try {
    await connectToDatabase();
    
    // Verify admin access
    const adminId = await getUserIdFromToken(request);
    const adminUser = await User.findById(adminId);
    
    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { action } = await request.json(); // 'approve' or 'reject'

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    let updateData = {};
    
    if (action === 'approve') {
      updateData = {
        status: 'approved',
        approvedAt: new Date(),
        approvedBy: adminId
      };
    } else if (action === 'reject') {
      updateData = {
        status: 'rejected',
        rejectedAt: new Date(),
        approvedBy: adminId
      };
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action' },
        { status: 400 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).select('-password');

    console.log(`✅ User ${action}ed:`, updatedUser.email);

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: `User ${action}d successfully`
    });

  } catch (error) {
    console.error('User approval error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  try {
    await connectToDatabase();
    
    const adminId = await getUserIdFromToken(request);
    const adminUser = await User.findById(adminId);
    
    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    const user = await User.findById(id).select('-password').populate('approvedBy', 'name email');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user
    });

  } catch (error) {
    console.error('User fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}