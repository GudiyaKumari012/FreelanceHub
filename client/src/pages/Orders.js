import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  delivered: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders');
        setOrders(data);
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all', 'pending', 'in_progress', 'delivered', 'completed', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === s ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s === 'all' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 flex items-center gap-4 hover:shadow-md transition-shadow block">
              <div className="w-16 h-14 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {order.gigImage ? (
                  <img src={order.gigImage} alt="" className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{order.gigTitle}</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {user.role === 'freelancer'
                    ? `From: ${order.buyerId?.username}`
                    : `By: ${order.sellerId?.username}`}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-gray-900">${order.price}</p>
                <span className={`badge mt-1 inline-block ${statusColors[order.status] || ''}`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📋</p>
          <h3 className="text-lg font-semibold text-gray-700">No orders found</h3>
          {user.role === 'client' && (
            <Link to="/gigs" className="btn-primary mt-4 inline-block">Browse Gigs</Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Orders;
