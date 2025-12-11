// hooks/useReviews.js
'use client';
import { useState, useEffect } from 'react';

export function useReviews(productId) {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (productId) {
      fetchReviews();
      fetchReviewStats();
    }
  }, [productId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/reviews?productId=${productId}&page=1&limit=10`);
      
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      } else {
        setError('Failed to fetch reviews');
      }
    } catch (err) {
      setError('Failed to load reviews');
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviewStats = async () => {
    try {
      // Use the main reviews API to calculate stats
      const response = await fetch(`/api/reviews?productId=${productId}&limit=100`);
      
      if (response.ok) {
        const data = await response.json();
        const allReviews = data.reviews || [];
        
        if (allReviews.length > 0) {
          const averageRating = allReviews.reduce((acc, review) => acc + review.rating, 0) / allReviews.length;
          const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          
          allReviews.forEach(review => {
            if (review.rating >= 1 && review.rating <= 5) {
              ratingDistribution[Math.floor(review.rating)]++;
            }
          });

          setStats({
            averageRating,
            totalReviews: allReviews.length,
            ratingDistribution
          });
        }
      }
    } catch (err) {
      console.error('Error fetching review stats:', err);
    }
  };

  const refetch = () => {
    fetchReviews();
    fetchReviewStats();
  };

  return {
    reviews,
    stats,
    loading,
    error,
    refetch
  };
}