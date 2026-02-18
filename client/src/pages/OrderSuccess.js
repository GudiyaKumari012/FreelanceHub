// OrderSuccess.js
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const orderId = searchParams.get('orderId');
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (orderId) {
      api.get(`/payments/confirm?orderId=${orderId}&sessionId=${sessionId || ''}`)
        .then(({ data }) => setOrder(data))
        .catch(() => {});
    }
  }, [orderId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card p-10 text-center max-w-md w-full mx-4">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
        <p className="text-gray-500 mb-6">
          Your order has been placed. The freelancer will start working on it soon.
        </p>
        {order && (
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
            <p className="text-sm font-medium text-gray-700">{order.gigTitle}</p>
            <p className="text-lg font-bold text-green-600 mt-1">${order.price}</p>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Link to="/orders" className="btn-primary">View My Orders</Link>
          <Link to="/gigs" className="btn-secondary">Browse More Gigs</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
