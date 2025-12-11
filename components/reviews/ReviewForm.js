'use client';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';


export default function ReviewForm({ productId, orderId, onReviewSubmitted }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('Please login to submit a review');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // credentials: 'include' is not needed since we're using JWT in cookies
        body: JSON.stringify({
          productId,
          orderId,
          rating,
          title,
          comment,
          images
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      // Step 2: Update order review status
      try {
        const updateOrderResponse = await fetch(`/api/orders/${orderId}/review`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // ✅ ADD THIS
          body: JSON.stringify({
            productId,
            reviewed: true
          }),
        });

        if (!updateOrderResponse.ok) {
          console.warn('Review submitted but failed to update order status');
        }
      } catch (orderError) {
        console.warn('Failed to update order status:', orderError);
      }

      // Reset form
      setRating(0);
      setTitle('');
      setComment('');
      setImages([]);

      if (onReviewSubmitted) {
        onReviewSubmitted(data.review);
      }

      alert('Review submitted successfully! Thank you for your feedback.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Enhanced Star Rating Component
  const StarRating = ({ rating, setRating }) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => document.getElementById(`star-${star}`)?.classList.add('scale-110')}
            onMouseLeave={() => document.getElementById(`star-${star}`)?.classList.remove('scale-110')}
            className="transition-transform duration-200 focus:outline-none"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <span
              id={`star-${star}`}
              className={`text-3xl transition-all duration-200 ${star <= rating
                  ? 'text-yellow-400 drop-shadow-sm'
                  : 'text-gray-300 hover:text-yellow-200'
                }`}
            >
              {star <= rating ? '★' : '☆'}
            </span>
          </button>
        ))}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
        <p className="text-yellow-800">Please login to submit a review</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Write a Review</h3>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-start">
          <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Star Rating */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Rating <span className="text-red-500">*</span>
          </label>
          <StarRating rating={rating} setRating={setRating} />
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-500">
              {rating > 0 ? (
                <span className="font-medium text-gray-700">
                  {rating} star{rating > 1 ? 's' : ''}
                </span>
              ) : (
                'Select your rating'
              )}
            </span>
            <span className="text-xs text-gray-400">Required</span>
          </div>
        </div>

        {/* Review Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Review Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
            required
            maxLength={100}
            placeholder="Summarize your experience in a few words..."
          />
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs text-gray-500">
              {title.length}/100 characters
            </span>
            <span className="text-xs text-gray-400">Required</span>
          </div>
        </div>

        {/* Review Comment */}
        <div>
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
            Your Review <span className="text-red-500">*</span>
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 resize-none"
            required
            maxLength={500}
            placeholder="Share your detailed experience with this product. What did you like? What could be improved?"
          />
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs text-gray-500">
              {comment.length}/500 characters
            </span>
            <span className="text-xs text-gray-400">Required</span>
          </div>
        </div>

        {/* Image Upload (Optional - for future enhancement) */}
        <div className="border-t border-gray-200 pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Photos (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm text-gray-500 mt-2">
              <button type="button" className="text-blue-600 hover:text-blue-500 font-medium">
                Click to upload
              </button>{' '}
              or drag and drop
            </p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF up to 10MB</p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || rating === 0 || !title.trim() || !comment.trim()}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 font-medium shadow-sm"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </span>
            ) : (
              'Submit Review'
            )}
          </button>

          <button
            type="button"
            onClick={() => onReviewSubmitted?.()}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200 font-medium"
          >
            Cancel
          </button>
        </div>

        {/* Help Text */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
  <div className="flex">
    <svg className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
    <div className="ml-3">
      <p className="text-sm text-green-700">
        Your review will be visible to other customers immediately. 
        Please be honest and constructive in your feedback.
      </p>
    </div>
  </div>
</div>
      </form>
    </div>
  );
}