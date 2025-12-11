'use client';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import PendingUsers from '../../../components/admin/PendingUsers';

export default function AdminDashboard() {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,           // ✅ WILL BE UPDATED
    todaysOrders: 0,          // ✅ NEW
    totalUsers: 0,
    pendingUsers: 0,
    approvedUsers: 0,
    revenue: 0,
    totalMessages: 0,
    newMessages: 0
  });

  useEffect(() => {
    if (!loading && (!isAuthenticated || !isAdmin)) {
      router.push('/');
    }
  }, [loading, isAuthenticated, isAdmin, router]);

  // Fetch admin stats
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchAdminStats();
      
      // Listen for refresh events from PendingUsers component
      const handleRefreshStats = () => fetchAdminStats();
      window.addEventListener('refreshStats', handleRefreshStats);
      
      // Set up real-time updates for messages and orders
      const refreshInterval = setInterval(() => {
        fetchMessagesCount();
        fetchOrdersCount();
      }, 15000); // Refresh every 15 seconds
      
      return () => {
        window.removeEventListener('refreshStats', handleRefreshStats);
        clearInterval(refreshInterval);
      };
    }
  }, [isAuthenticated, isAdmin]);

  const fetchAdminStats = async () => {
    try {
      // Fetch products count
      const productsRes = await fetch('/api/products?limit=1');
      const productsData = await productsRes.json();
      
      // Fetch users stats
      const usersRes = await fetch('/api/admin/users?limit=1');
      const usersData = await usersRes.json();

      // Fetch messages count
      await fetchMessagesCount();

      // Fetch orders count
      await fetchOrdersCount();

      setStats(prev => ({
        ...prev,
        totalProducts: productsData.pagination?.total || 0,
        totalUsers: usersData.stats?.total || 0,
        pendingUsers: usersData.stats?.pending || 0,
        approvedUsers: usersData.stats?.approved || 0,
        revenue: 0      // Add revenue API later
      }));
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    }
  };

  const fetchMessagesCount = async () => {
    try {
      const response = await fetch('/api/admin/messages/count');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStats(prev => ({
            ...prev,
            totalMessages: data.counts.total,
            newMessages: data.counts.new
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching messages count:', error);
    }
  };

  const fetchOrdersCount = async () => {
    try {
      const response = await fetch('/api/admin/orders/count');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStats(prev => ({
            ...prev,
            totalOrders: data.counts.total,
            todaysOrders: data.counts.todays
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching orders count:', error);
      // Fallback: try to get orders count from the regular orders API
      try {
        const ordersRes = await fetch('/api/orders?all=true&limit=1');
        const ordersData = await ordersRes.json();
        if (ordersData.success) {
          setStats(prev => ({
            ...prev,
            totalOrders: ordersData.pagination?.total || 0
          }));
        }
      } catch (fallbackError) {
        console.error('Fallback orders count also failed:', fallbackError);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Welcome Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Admin Dashboard 👑
              </h1>
              <p className="text-gray-600">
                Welcome back, {user?.name}! Manage your store efficiently.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                Administrator
              </span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Products Card */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
              </div>
            </div>
            <Link href="/dashboard/admin/products" className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-4 block">
              Manage products →
            </Link>
          </div>

          {/* ✅ UPDATED Orders Card */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                <div className="flex space-x-2 mt-1">
                  {stats.todaysOrders > 0 ? (
                    <span className="text-xs bg-green-100 text-green-800 px-1 rounded">
                      📈 {stats.todaysOrders} today
                    </span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 rounded">
                      📊 No orders today
                    </span>
                  )}
                </div>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
              </div>
            </div>
            <Link href="/dashboard/admin/orders" className="text-green-600 hover:text-green-700 text-sm font-medium mt-4 block">
              View orders →
            </Link>
          </div>

          {/* Users Card */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                <div className="flex space-x-2 mt-1">
                  <span className="text-xs bg-green-100 text-green-800 px-1 rounded">✓ {stats.approvedUsers}</span>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-1 rounded">⏳ {stats.pendingUsers}</span>
                </div>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                </svg>
              </div>
            </div>
            <Link href="/dashboard/admin/users" className="text-purple-600 hover:text-purple-700 text-sm font-medium mt-4 block">
              Manage users →
            </Link>
          </div>

          {/* Messages Card */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Messages</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalMessages}</p>
                <div className="flex space-x-2 mt-1">
                  {stats.newMessages > 0 ? (
                    <span className="text-xs bg-red-100 text-red-800 px-1 rounded animate-pulse">
                      🔴 {stats.newMessages} new
                    </span>
                  ) : (
                    <span className="text-xs bg-green-100 text-green-800 px-1 rounded">
                      ✓ All read
                    </span>
                  )}
                </div>
              </div>
              <div className="bg-indigo-100 p-3 rounded-full">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                </svg>
              </div>
            </div>
            <Link href="/dashboard/admin/messages" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium mt-4 block">
              View messages →
            </Link>
          </div>
        </div>

        {/* Pending Users & Messages Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <PendingUsers />
          </div>
          
          {/* Quick Actions */}
          <div className="space-y-6">
            {/* Manage Products */}
            <Link href="/dashboard/admin/products" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200 block">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Manage Products</h3>
                <p className="text-sm text-gray-600">Add, edit, or remove products</p>
              </div>
            </Link>

            {/* Add New Product */}
            <Link href="/dashboard/admin/products/new" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200 block">
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Add New Product</h3>
                <p className="text-sm text-gray-600">Create a new product listing</p>
              </div>
            </Link>

            {/* View Messages */}
            <Link href="/dashboard/admin/messages" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200 block">
              <div className="text-center">
                <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">View Messages</h3>
                <p className="text-sm text-gray-600">
                  {stats.newMessages > 0 ? (
                    <span className="text-red-600 font-medium">
                      {stats.newMessages} new message{stats.newMessages !== 1 ? 's' : ''}
                    </span>
                  ) : (
                    "Check customer inquiries"
                  )}
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Real-time Updates Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-sm text-blue-800">
            🔄 Real-time updates enabled • Data refreshes every 15 seconds
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Orders: {stats.totalOrders} • Messages: {stats.totalMessages} • Today's Orders: {stats.todaysOrders}
          </p>
        </div>
      </div>
    </div>
  );
}