import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const OrderDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-blue-100 text-blue-700',
    delivered: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch { toast.error('Order not found'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const updateStatus = async (status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      setOrder(data);
      toast.success(`Order ${status.replace('_', ' ')}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const submitReview = async () => {
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        gigId: order.gigId._id,
        orderId: order._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Review submitted!');
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" /></div>;
  if (!order) return null;

  const isSeller = user._id === order.sellerId._id;
  const isBuyer = user._id === order.buyerId._id;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/orders" className="text-green-600 hover:text-green-700">← Back to Orders</Link>
      </div>

      <div className="card p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{order.gigTitle}</h1>
            <p className="text-sm text-gray-500 mt-1">Order #{order._id.slice(-8).toUpperCase()}</p>
          </div>
          <span className={`badge text-sm ${statusColors[order.status]}`}>
            {order.status.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Client</span>
            <p className="font-medium">{order.buyerId?.username}</p>
          </div>
          <div>
            <span className="text-gray-500">Freelancer</span>
            <p className="font-medium">{order.sellerId?.username}</p>
          </div>
          <div>
            <span className="text-gray-500">Price</span>
            <p className="font-bold text-green-600 text-base">${order.price}</p>
          </div>
          <div>
            <span className="text-gray-500">Delivery</span>
            <p className="font-medium">{order.deliveryTime} days</p>
          </div>
          <div>
            <span className="text-gray-500">Payment</span>
            <p className={`font-medium ${order.isPaid ? 'text-green-600' : 'text-red-500'}`}>
              {order.isPaid ? '✅ Paid' : '❌ Unpaid'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Created</span>
            <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {order.requirements && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-1">Client Requirements</p>
            <p className="text-sm text-gray-600">{order.requirements}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="card p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Order Actions</h2>
        <div className="flex flex-wrap gap-3">
          {isSeller && order.status === 'in_progress' && (
            <button onClick={() => updateStatus('delivered')} className="btn-primary">
              Mark as Delivered
            </button>
          )}
          {isBuyer && order.status === 'delivered' && (
            <button onClick={() => updateStatus('completed')} className="btn-primary">
              ✅ Accept & Complete
            </button>
          )}
          {(isBuyer || isSeller) && order.status === 'pending' && (
            <button onClick={() => updateStatus('cancelled')} className="btn-danger">
              Cancel Order
            </button>
          )}
          <Link to={`/messages`} className="btn-secondary">
            💬 Message {isBuyer ? 'Seller' : 'Client'}
          </Link>
        </div>
      </div>

      {/* Review Section */}
      {isBuyer && order.status === 'completed' && !order.isReviewed && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Leave a Review</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setReviewForm({...reviewForm, rating: s})}
                    className={`text-2xl transition-transform hover:scale-110 ${s <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                rows={3}
                placeholder="Share your experience..."
                className="input-field resize-none"
              />
            </div>
            <button onClick={submitReview} disabled={submittingReview || !reviewForm.comment} className="btn-primary">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </div>
      )}

      {order.isReviewed && (
        <div className="card p-4 bg-green-50 border border-green-200">
          <p className="text-green-700 text-sm font-medium">✅ You've already reviewed this order</p>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
