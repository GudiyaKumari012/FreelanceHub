import React from 'react';
import { Link } from 'react-router-dom';

const StarIcon = ({ filled }) => (
  <svg className={`w-4 h-4 ${filled ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const GigCard = ({ gig }) => {
  const avgRating = gig.starNumber > 0 ? (gig.totalStars / gig.starNumber).toFixed(1) : 0;

  return (
    <Link to={`/gig/${gig._id}`} className="card hover:shadow-md transition-shadow duration-200 block">
      {/* Image */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {gig.images && gig.images.length > 0 ? (
          <img
            src={gig.images[0]}
            alt={gig.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-green-200">
            <span className="text-green-600 text-4xl">🎨</span>
          </div>
        )}
        <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full">
          {gig.category}
        </span>
      </div>

      {/* Seller info */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-medium text-xs overflow-hidden">
            {gig.sellerId?.avatar ? (
              <img src={gig.sellerId.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              gig.sellerId?.username?.[0]?.toUpperCase() || 'S'
            )}
          </div>
          <span className="text-sm text-gray-600 font-medium">{gig.sellerId?.username || 'Seller'}</span>
          {gig.sellerId?.country && (
            <span className="text-xs text-gray-400 ml-auto">{gig.sellerId.country}</span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-medium text-gray-900 text-sm line-clamp-2 leading-snug mb-3">
          {gig.title}
        </h3>

        {/* Rating */}
        {gig.starNumber > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <StarIcon filled />
            <span className="text-sm font-semibold text-gray-800">{avgRating}</span>
            <span className="text-xs text-gray-500">({gig.starNumber})</span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {gig.deliveryTime}d delivery
          </div>
          <div>
            <span className="text-xs text-gray-400">Starting at </span>
            <span className="font-bold text-gray-900">${gig.price}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GigCard;
