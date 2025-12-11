// components/reviews/ProductReviews.js
'use client';
import { useState, useEffect } from 'react';
import ReviewList from './ReviewList';

export default function ProductReviews({ productId }) {
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });

  useEffect(() => {
    fetchReviewStats();
  }, [productId]);

  const fetchReviewStats = async () => {
    try {
      // Get all reviews and calculate stats locally
      const response = await fetch(`/api/reviews?productId=${productId}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        const reviews = data.reviews || [];
        
        if (reviews.length > 0) {
          const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
          const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          
          reviews.forEach(review => {
            const rating = Math.floor(review.rating);
            if (rating >= 1 && rating <= 5) {
              ratingDistribution[rating]++;
            }
          });

          setStats({
            averageRating,
            totalReviews: reviews.length,
            ratingDistribution
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch review stats:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
        {stats.totalReviews > 0 && (
          <div className="text-right">
            <div className="flex items-center space-x-2">
              <span className="text-3xl font-bold text-gray-900">
                {stats.averageRating.toFixed(1)}
              </span>
              <div className="flex flex-col">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-lg ${
                        star <= Math.floor(stats.averageRating)
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <ReviewList productId={productId} />
    </div>
  );
}