import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon, color }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myGigs, setMyGigs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          api.get('/users/stats'),
          api.get('/orders'),
        ]);
        setStats(statsRes.data);
        setOrders(ordersRes.data.slice(0, 5));

        if (user.role === 'freelancer') {
          const gigsRes = await api.get('/gigs/my');
          setMyGigs(gigsRes.data);
        }
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteGig = async (gigId) => {
    if (!window.confirm('Delete this gig?')) return;
    try {
      await api.delete(`/gigs/${gigId}`);
      setMyGigs(myGigs.filter(g => g._id !== gigId));
      toast.success('Gig deleted');
    } catch {
      toast.error('Failed to delete gig');
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-blue-100 text-blue-700',
    delivered: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user.username}! 👋
          </h1>
          <p className="text-gray-500 mt-1 capitalize">{user.role} Dashboard</p>
        </div>
        {user.role === 'freelancer' && (
          <Link to="/create-gig" className="btn-primary">+ Create Gig</Link>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {user.role === 'freelancer' ? (
            <>
              <StatCard title="Total Gigs" value={stats.totalGigs} icon="🎯" color="text-blue-600" />
              <StatCard title="Total Orders" value={stats.totalOrders} icon="📋" color="text-gray-800" />
              <StatCard title="Active Orders" value={stats.activeOrders} icon="⚡" color="text-orange-500" />
              <StatCard title="Total Earnings" value={`$${stats.totalEarnings}`} icon="💰" color="text-green-600" />
            </>
          ) : (
            <>
              <StatCard title="Total Orders" value={stats.totalOrders} icon="🛒" color="text-gray-800" />
              <StatCard title="Active Orders" value={stats.activeOrders} icon="⚡" color="text-orange-500" />
              <StatCard title="Completed" value={stats.completedOrders} icon="✅" color="text-green-600" />
              <StatCard title="Total Spent" value={`$${stats.totalSpent}`} icon="💳" color="text-blue-600" />
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Gigs (Freelancer only) */}
        {user.role === 'freelancer' && (
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-800 text-lg">My Gigs</h2>
              <Link to="/create-gig" className="text-green-600 text-sm hover:text-green-700">+ New</Link>
            </div>
            {myGigs.length > 0 ? (
              <div className="space-y-3">
                {myGigs.map(gig => (
                  <div key={gig._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="w-12 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {gig.images?.[0] ? (
                        <img src={gig.images[0]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{gig.title}</p>
                      <p className="text-xs text-gray-500">${gig.price} • {gig.sales} sales</p>
                    </div>
                    <div className="flex gap-1">
                      <Link to={`/edit-gig/${gig._id}`}
                        className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50">
                        Edit
                      </Link>
                      <button onClick={() => handleDeleteGig(gig._id)}
                        className="text-xs text-red-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-4xl mb-2">🎯</p>
                <p className="text-sm">No gigs yet</p>
                <Link to="/create-gig" className="text-green-600 text-sm font-medium mt-1 inline-block">Create your first gig →</Link>
              </div>
            )}
          </div>
        )}

        {/* Recent Orders */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800 text-lg">Recent Orders</h2>
            <Link to="/orders" className="text-green-600 text-sm hover:text-green-700">View all</Link>
          </div>
          {orders.length > 0 ? (
            <div className="space-y-3">
              {orders.map(order => (
                <Link key={order._id} to={`/orders/${order._id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{order.gigTitle}</p>
                    <p className="text-xs text-gray-500">${order.price}</p>
                  </div>
                  <span className={`badge ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-4xl mb-2">📋</p>
              <p className="text-sm">No orders yet</p>
              {user.role === 'client' && (
                <Link to="/gigs" className="text-green-600 text-sm font-medium mt-1 inline-block">Browse gigs →</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
