// components/reviews/ReviewItem.js - Complete updated version
'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function ReviewItem({ review }) {
  const { user, isAuthenticated } = useAuth();
  const [helpful, setHelpful] = useState(review.helpful || 0);
  const [notHelpful, setNotHelpful] = useState(review.notHelpful || 0);
  const [userAction, setUserAction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Determine user's previous vote
  useEffect(() => {
    if (user && review.helpfulVotes && review.notHelpfulVotes) {
      if (review.helpfulVotes.includes(user._id)) {
        setUserAction('helpful');
      } else if (review.notHelpfulVotes.includes(user._id)) {
        setUserAction('not-helpful');
      }
    }
  }, [user, review.helpfulVotes, review.notHelpfulVotes]);

  const handleHelpful = async () => {
    if (!isAuthenticated) {
      alert('Please login to vote on reviews');
      return;
    }

    if (loading) return;
    
    setLoading(true);
    
    try {
      const response = await fetch(`/api/reviews/${review._id}/helpful`, {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (data.success) {
        setHelpful(data.helpful);
        setNotHelpful(data.notHelpful);
        setUserAction(data.userAction);
      } else {
        console.error('Failed to mark helpful:', data.error);
        alert(data.error || 'Failed to update vote');
      }
    } catch (error) {
      console.error('Failed to mark helpful:', error);
      alert('Failed to update vote');
    } finally {
      setLoading(false);
    }
  };

  const handleNotHelpful = async () => {
    if (!isAuthenticated) {
      alert('Please login to vote on reviews');
      return;
    }

    if (loading) return;
    
    setLoading(true);
    
    try {
      const response = await fetch(`/api/reviews/${review._id}/not-helpful`, {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (data.success) {
        setHelpful(data.helpful);
        setNotHelpful(data.notHelpful);
        setUserAction(data.userAction);
      } else {
        console.error('Failed to mark not helpful:', data.error);
        alert(data.error || 'Failed to update vote');
      }
    } catch (error) {
      console.error('Failed to mark not helpful:', error);
      alert('Failed to update vote');
    } finally {
      setLoading(false);
    }
  };

  const getButtonClass = (type) => {
    const baseClass = "flex items-center space-x-1 px-3 py-1 rounded-md text-sm font-medium transition-colors";
    
    if (type === 'helpful') {
      return `${baseClass} ${
        userAction === 'helpful' 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`;
    } else {
      return `${baseClass} ${
        userAction === 'not-helpful' 
          ? 'bg-red-100 text-red-800 border border-red-200' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`;
    }
  };

  return (
    <div className="border-b border-gray-200 pb-6">
      {/* Review Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-gray-900">{review.title}</h4>
          <div className="flex items-center space-x-2 mt-1">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-lg ${
                    i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-sm text-gray-500">
              by {review.user?.name || 'Anonymous'}
            </span>
            {review.isVerified && (
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Verified Purchase
              </span>
            )}
          </div>
        </div>
        <span className="text-sm text-gray-500">
          {new Date(review.createdAt).toLocaleDateString()}
        </span>
      </div>

      {/* Review Content */}
      <p className="text-gray-700 mb-3">{review.comment}</p>

      {/* Review Images */}
      {review.images && review.images.length > 0 && (
        <div className="flex space-x-2 mb-3">
          {review.images.map((image, index) => (
            <img
              key={index}
              src={image}
              alt="Review"
              className="w-16 h-16 object-cover rounded cursor-pointer"
              onClick={() => window.open(image, '_blank')}
            />
          ))}
        </div>
      )}

      {/* Helpful Actions */}
      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-600">Was this review helpful?</span>
        <div className="flex space-x-2">
          <button
            onClick={handleHelpful}
            disabled={loading}
            className={getButtonClass('helpful')}
          >
            <span>👍</span>
            <span>Yes</span>
            <span className="text-xs">({helpful})</span>
          </button>
          <button
            onClick={handleNotHelpful}
            disabled={loading}
            className={getButtonClass('not-helpful')}
          >
            <span>👎</span>
            <span>No</span>
            <span className="text-xs">({notHelpful})</span>
          </button>
        </div>
      </div>

      {/* User Vote Status */}
      {userAction && (
        <div className="mt-2 text-xs text-gray-500">
          You marked this review as {userAction === 'helpful' ? 'helpful' : 'not helpful'}
        </div>
      )}

      {/* Admin Replies */}
      {review.replies && review.replies.length > 0 && (
        <div className="mt-3 pl-4 border-l-4 border-blue-200 bg-blue-50 p-3 rounded">
          <div className="font-semibold text-blue-900">Admin Response:</div>
          {review.replies.map((reply, index) => (
            <div key={index} className="mt-1 text-blue-800">
              <p>{reply.comment}</p>
              <span className="text-xs text-blue-600">
                {new Date(reply.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}