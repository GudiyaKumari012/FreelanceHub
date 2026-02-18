import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StarIcon = ({ filled }) => (
  <svg className={`w-5 h-5 ${filled ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const GigDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gigRes, reviewsRes] = await Promise.all([
          api.get(`/gigs/${id}`),
          api.get(`/reviews/gig/${id}`),
        ]);
        setGig(gigRes.data);
        setReviews(reviewsRes.data);
      } catch {
        toast.error('Gig not found');
        navigate('/gigs');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handlePurchase = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role === 'freelancer') { toast.error('Freelancers cannot purchase gigs'); return; }
    setPurchasing(true);
    try {
      const { data } = await api.post('/payments/create-checkout-session', { gigId: id });
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
      setPurchasing(false);
    }
  };

  const handleContact = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      const { data } = await api.get(`/messages/conversations/${gig.sellerId._id}`);
      navigate(`/messages/${data._id}`);
    } catch {
      toast.error('Could not open conversation');
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
    </div>
  );

  if (!gig) return null;

  const avgRating = gig.starNumber > 0 ? (gig.totalStars / gig.starNumber).toFixed(1) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Gig Info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full mb-3">
              {gig.category}
            </span>
            <h1 className="text-2xl font-bold text-gray-900">{gig.title}</h1>
          </div>

          {/* Seller info */}
          <div className="flex items-center gap-3">
            <Link to={`/profile/${gig.sellerId._id}`}>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
                {gig.sellerId.avatar ? (
                  <img src={gig.sellerId.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-green-700 font-bold text-lg">
                    {gig.sellerId.username[0].toUpperCase()}
                  </span>
                )}
              </div>
            </Link>
            <div>
              <Link to={`/profile/${gig.sellerId._id}`} className="font-semibold text-gray-900 hover:text-green-600">
                {gig.sellerId.username}
              </Link>
              {gig.starNumber > 0 && (
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => <StarIcon key={s} filled={s <= Math.round(avgRating)} />)}
                  <span className="text-sm font-medium">{avgRating}</span>
                  <span className="text-sm text-gray-500">({gig.starNumber})</span>
                </div>
              )}
            </div>
          </div>

          {/* Images */}
          {gig.images?.length > 0 && (
            <div>
              <div className="rounded-xl overflow-hidden aspect-video bg-gray-100">
                <img src={gig.images[activeImage]} alt={gig.title} className="w-full h-full object-cover" />
              </div>
              {gig.images.length > 1 && (
                <div className="flex gap-2 mt-2">
                  {gig.images.map((img, i) => (
                    <button key={i} onClick={() => setActiveImage(i)}
                      className={`w-16 h-12 rounded-lg overflow-hidden border-2 ${activeImage === i ? 'border-green-500' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-3">About This Gig</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{gig.description}</p>
          </div>

          {/* Features */}
          {gig.features?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-3">What's Included</h2>
              <ul className="space-y-2">
                {gig.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700">
                    <span className="text-green-500">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* About Seller */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">About the Seller</h2>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-green-100 flex items-center justify-center flex-shrink-0">
                {gig.sellerId.avatar ? (
                  <img src={gig.sellerId.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-green-600">{gig.sellerId.username[0].toUpperCase()}</span>
                )}
              </div>
              <div>
                <h3 className="font-semibold">{gig.sellerId.username}</h3>
                {gig.sellerId.country && <p className="text-sm text-gray-500">📍 {gig.sellerId.country}</p>}
                {gig.sellerId.bio && <p className="text-gray-600 mt-2 text-sm">{gig.sellerId.bio}</p>}
                {gig.sellerId.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {gig.sellerId.skills.map(skill => (
                      <span key={skill} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">{skill}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">
              Reviews {reviews.length > 0 && <span className="text-gray-400 font-normal text-base">({reviews.length})</span>}
            </h2>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">
                        {r.userId?.username?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-sm">{r.userId?.username}</span>
                      <div className="flex ml-auto">
                        {[1,2,3,4,5].map(s => <StarIcon key={s} filled={s <= r.rating} />)}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{r.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Right: Order Panel */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-20">
            <div className="flex justify-between items-center mb-4">
              <span className="text-2xl font-bold text-gray-900">${gig.price}</span>
              <span className="text-sm text-gray-500">{gig.deliveryTime} day delivery</span>
            </div>

            <div className="space-y-3 mb-6 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>⏰ Delivery Time</span>
                <span className="font-medium">{gig.deliveryTime} days</span>
              </div>
              <div className="flex justify-between">
                <span>🔄 Revisions</span>
                <span className="font-medium">{gig.revisions}</span>
              </div>
              <div className="flex justify-between">
                <span>🛒 Total Sales</span>
                <span className="font-medium">{gig.sales}</span>
              </div>
            </div>

            {user?._id !== gig.sellerId._id && (
              <>
                <button
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="btn-primary w-full mb-3"
                >
                  {purchasing ? 'Redirecting...' : `Continue ($${gig.price})`}
                </button>
                <button onClick={handleContact} className="btn-secondary w-full">
                  Contact Seller
                </button>
              </>
            )}
            {user?._id === gig.sellerId._id && (
              <Link to={`/edit-gig/${gig._id}`} className="btn-secondary w-full text-center block">
                Edit Gig
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GigDetail;
